#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
绿联 NAS 专用自动化抓取与 GitHub 同步守护进程：
1. 走国内宽带直连抓取 NJhouse 每日销售快照 (fetch_wanliu_daily.py) 与每周一官方月报 (update_data.py)
2. 若配置了 GIT_PROXY，仅对 git fetch/pull/push 生效，抓取脚本强制直连国内官网
3. 仅当 wanliu_daily.json 或 data.json 有实质变动时提交并推送至 origin/main（触发 GitHub Pages 自动更新）
4. 若 GitHub 短时网络波动，数据已本地落盘，自动退避重试并在下一周期继续补推未同步提交
"""

import json
import os
import signal
import stat
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone

TZ_CN = timezone(timedelta(hours=8))
REPO_DIR = os.environ.get("REPO_DIR", "/app/repo")
BRANCH = os.environ.get("GIT_BRANCH", "main")
SYNC_TIMES_RAW = os.environ.get("SYNC_TIMES", "10:30,14:30,19:00,22:30")
MONTHLY_WEEKDAY = int(os.environ.get("MONTHLY_WEEKDAY", "0"))  # 0=周一

_STOP = False


def _handle_signal(signum, _frame):
    global _STOP
    print(f"[NAS] 收到退出信号 ({signum})，准备优雅退出...")
    _STOP = True


signal.signal(signal.SIGTERM, _handle_signal)
signal.signal(signal.SIGINT, _handle_signal)


def now_cn():
    return datetime.now(TZ_CN)


def log(msg):
    ts = now_cn().strftime("%Y-%m-%d %H:%M:%S")
    print(f"[{ts}] {msg}", flush=True)


def parse_slots(raw):
    slots = []
    for part in raw.split(","):
        part = part.strip()
        if not part:
            continue
        hh_s, mm_s = part.split(":", 1)
        slots.append((int(hh_s), int(mm_s)))
    slots = sorted(set(slots))
    return slots or [(10, 30), (14, 30), (19, 0), (22, 30)]


def make_direct_env():
    """抓取官网时剥离代理变量，确保走 NAS 国内宽带直连。"""
    env = os.environ.copy()
    for k in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"):
        env.pop(k, None)
    return env


def ensure_askpass():
    path = "/tmp/nas_git_askpass.sh"
    content = (
        "#!/bin/sh\n"
        'case "$1" in\n'
        '  *Username*) echo "${GITHUB_ACTOR:-x-access-token}" ;;\n'
        '  *) echo "${GITHUB_TOKEN:-}" ;;\n'
        "esac\n"
    )
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    os.chmod(path, stat.S_IRUSR | stat.S_IWUSR | stat.S_IXUSR)
    return path


def make_git_env():
    env = os.environ.copy()
    env["GIT_TERMINAL_PROMPT"] = "0"
    if env.get("GITHUB_TOKEN"):
        env["GIT_ASKPASS"] = ensure_askpass()
    git_proxy = env.get("GIT_PROXY", "").strip()
    if git_proxy:
        env["HTTP_PROXY"] = git_proxy
        env["HTTPS_PROXY"] = git_proxy
        env["http_proxy"] = git_proxy
        env["https_proxy"] = git_proxy
    return env


def run_cmd(cmd, cwd=REPO_DIR, env=None, timeout=120):
    return subprocess.run(
        cmd,
        cwd=cwd,
        env=env,
        text=True,
        capture_output=True,
        timeout=timeout,
    )


def ensure_git_config():
    name = os.environ.get("GIT_USER_NAME", "UGREEN-NAS-Bot")
    email = os.environ.get("GIT_USER_EMAIL", "nas-sync@users.noreply.github.com")
    run_cmd(["git", "config", "user.name", name])
    run_cmd(["git", "config", "user.email", email])


def sync_from_remote(git_env):
    for attempt in range(1, 4):
        res = run_cmd(["git", "pull", "--rebase", "--autostash", "origin", BRANCH], env=git_env, timeout=90)
        if res.returncode == 0:
            return True
        log(f"[Warn] git pull --rebase 第 {attempt}/3 次失败: {res.stderr.strip()}")
        run_cmd(["git", "rebase", "--abort"], env=git_env)
        if attempt < 3:
            time.sleep(attempt * 5)
    return False


def run_fetch_with_retry(script_rel_path, direct_env, attempts=3):
    for i in range(1, attempts + 1):
        res = run_cmd([sys.executable, script_rel_path], env=direct_env, timeout=120)
        if res.returncode == 0:
            if res.stdout:
                for line in res.stdout.strip().splitlines():
                    log(f"  {line}")
            return True
        err_msg = (res.stderr or res.stdout or "").strip()
        log(f"[Warn] 执行 {script_rel_path} 第 {i}/{attempts} 次失败: {err_msg}")
        if i < attempts and not _STOP:
            time.sleep(i * 20)
    return False


def has_unpushed_commits(git_env):
    res = run_cmd(["git", "rev-list", "--count", f"origin/{BRANCH}..HEAD"], env=git_env)
    if res.returncode != 0:
        return False
    try:
        return int(res.stdout.strip() or "0") > 0
    except ValueError:
        return False


def push_with_retry(git_env):
    backoffs = [5, 15, 30, 60, 120]
    for idx, delay in enumerate(backoffs, start=1):
        res_pull = run_cmd(["git", "pull", "--rebase", "origin", BRANCH], env=git_env, timeout=90)
        if res_pull.returncode != 0:
            log(f"[Warn] push 前拉取变基失败 ({idx}/{len(backoffs)}): {res_pull.stderr.strip()}")
            run_cmd(["git", "rebase", "--abort"], env=git_env)
        res_push = run_cmd(["git", "push", "origin", BRANCH], env=git_env, timeout=90)
        if res_push.returncode == 0:
            return True
        log(f"[Warn] git push 第 {idx}/{len(backoffs)} 次失败: {res_push.stderr.strip()}")
        if idx < len(backoffs) and not _STOP:
            time.sleep(delay)
    return False


def load_latest_snapshot_time():
    """读取 wanliu_daily.json 中记录的最新快照时间。"""
    path = os.path.join(REPO_DIR, "wanliu_daily.json")
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return str(data.get("updated_at") or "")
    except Exception:
        return ""


def write_nas_status(sync_dt, data_changed, ok_daily, reason):
    """写入最近一次 NAS 同步心跳，供前端看板展示精确同步时间。"""
    path = os.path.join(REPO_DIR, "nas_status.json")
    if data_changed:
        status = "updated"
        result_text = "已采集并更新销售快照"
    elif ok_daily:
        status = "no_change"
        result_text = "官网已巡检（数据无变化）"
    else:
        status = "error"
        result_text = "官网采集异常（等待下周期重试）"

    payload = {
        "source": "UGREEN NAS Docker Sync",
        "last_sync_at": sync_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "last_data_updated_at": load_latest_snapshot_time(),
        "last_status": status,
        "last_result_text": result_text,
        "reason": reason,
        "schedule": SYNC_TIMES_RAW,
    }
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")


def run_sync_cycle(reason="scheduled", force_monthly=False):
    log(f"=== 开始执行同步任务 ({reason}) ===")
    ensure_git_config()
    git_env = make_git_env()
    direct_env = make_direct_env()

    if not sync_from_remote(git_env):
        log("[Warn] 拉取远端更新失败，仍继续执行本地采集并尝试后续补推。")

    ok_daily = run_fetch_with_retry("scripts/fetch_wanliu_daily.py", direct_env, attempts=3)
    if not ok_daily:
        log("[Error] 每日销售数据采集失败。")

    cur = now_cn()
    if force_monthly or (cur.weekday() == MONTHLY_WEEKDAY and cur.hour < 12):
        log("检查南京网上房地产月度市场报告更新...")
        run_fetch_with_retry("scripts/update_data.py", direct_env, attempts=3)

    data_status = run_cmd(["git", "status", "--porcelain", "wanliu_daily.json", "data.json"])
    data_changed = bool(data_status.stdout.strip())
    write_nas_status(cur, data_changed, ok_daily, reason)

    status_res = run_cmd(["git", "status", "--porcelain", "wanliu_daily.json", "data.json", "nas_status.json"])
    if status_res.stdout.strip():
        run_cmd(["git", "add", "wanliu_daily.json", "data.json", "nas_status.json"])
        if data_changed:
            msg = f"data: daily snapshot for Wanliu Jiangning {cur.strftime('%Y-%m-%d')} (NAS {cur.strftime('%H:%M')})"
        else:
            msg = f"chore(nas): sync heartbeat {cur.strftime('%Y-%m-%d %H:%M')} (no data change)"
        c_res = run_cmd(["git", "commit", "-m", msg])
        if c_res.returncode == 0:
            log(f"已提交本地同步更新: {msg}")
        else:
            log(f"[Warn] git commit 失败: {c_res.stderr.strip()}")
    else:
        log("本次采集与同步状态无变动，无需新建提交。")

    if has_unpushed_commits(git_env):
        if os.environ.get("GITHUB_TOKEN"):
            if push_with_retry(git_env):
                log("已成功推送至 GitHub main 分支（GitHub Pages 将自动刷新）。")
            else:
                log("[Warn] 推送 GitHub 暂时失败，快照已安全保存在 NAS 本地，将在下个周期自动补推。")
        else:
            log("[Warn] 未配置 GITHUB_TOKEN，跳过 git push（仅本地 NAS 看板已更新）。")


def next_slot_dt(after_dt, slots):
    today = after_dt.date()
    for hh, mm in slots:
        candidate = datetime(today.year, today.month, today.day, hh, mm, tzinfo=TZ_CN)
        if candidate > after_dt:
            return candidate
    tomorrow = today + timedelta(days=1)
    hh, mm = slots[0]
    return datetime(tomorrow.year, tomorrow.month, tomorrow.day, hh, mm, tzinfo=TZ_CN)


def main():
    slots = parse_slots(SYNC_TIMES_RAW)
    log(f"绿联 NAS 同步守护进程启动 | 每日调度时间 (北京时间): {', '.join(f'{h:02d}:{m:02d}' for h, m in slots)}")
    run_sync_cycle(reason="startup", force_monthly=os.environ.get("RUN_MONTHLY_ON_BOOT", "0") == "1")

    while not _STOP:
        nxt = next_slot_dt(now_cn(), slots)
        log(f"下一次定时同步时间: {nxt.strftime('%Y-%m-%d %H:%M:%S')} (北京时间)")
        while not _STOP and now_cn() < nxt:
            time.sleep(min(30, max(1, (nxt - now_cn()).total_seconds())))
        if not _STOP:
            run_sync_cycle(reason=f"slot-{nxt.strftime('%H:%M')}")


if __name__ == "__main__":
    main()
