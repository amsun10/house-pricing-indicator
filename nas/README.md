# 绿联 NAS 自动化数据同步 & 内网极速看板部署指南

使用绿联 NAS（UGOS / UGOS Pro）的 **Docker 项目 (Compose)** 运行后：
- **抓官网走国内宽带**：每天按北京时间 `10:30`、`14:30`、`19:00`、`22:30` 自动抓取南京网上房地产官方数据（不再靠 GitHub 海外机房“碰运气”）。
- **公网分享页面照常自动更新**：数据变动后自动推送至 GitHub `main` 分支，约 1~2 分钟内自动刷新你的 GitHub Pages（`https://amsun10.github.io/house-pricing-indicator/`）。
- **附带内网秒开看板**：家里局域网访问 `http://绿联NAS-IP:8765` 即可直接查看最新数据与 3D 户型。

---

## 部署步骤（约 3 分钟）

### 1. 在 GitHub 生成最小权限 Token
1. 打开 GitHub 右上角头像 -> **Settings** -> 左侧最底部 **Developer settings** -> **Personal access tokens** -> **Fine-grained tokens** -> **Generate new token**。
2. **Repository access** 选择 **Only select repositories** -> 勾选 `house-pricing-indicator`。
3. **Permissions -> Repository permissions** 中仅将 **Contents** 设为 **Read and write**，生成并复制 Token（`github_pat_...`）。

### 2. 在绿联 NAS 创建 Docker 项目
1. 在绿联文件管理新建目录，例如 `/docker/house-pricing-indicator`。
2. 将本目录下的 [`docker-compose.yml`](./docker-compose.yml) 放入该目录，并新建 `.env` 文件（可复制 `.env.example`）：
   ```env
   GITHUB_TOKEN=github_pat_你的真实令牌
   GITHUB_REPO=amsun10/house-pricing-indicator
   GIT_BRANCH=main
   SYNC_TIMES=10:30,14:30,19:00,22:30
   WEB_PORT=8765
   GIT_PROXY=
   ```
   > 也可以直接在绿联「Docker -> 项目 -> 创建」中粘贴 `docker-compose.yml` 并填写环境变量。
   > 若 NAS 无法直连 GitHub，可在 `GIT_PROXY` 填入局域网代理（例如 `http://192.168.1.10:7890`）；抓取 `njhouse.com.cn` 会自动忽略该代理、强制国内直连。

### 3. 启动并确认日志
点击**启动项目**后，打开 `house-pricing-sync` 容器日志，看到类似输出即表示成功运行：
```text
绿联 NAS 同步守护进程启动 | 每日调度时间 (北京时间): 10:30, 14:30, 19:00, 22:30
=== 开始执行同步任务 (startup) ===
[Success] 2026-12-15 快照已保存至 ...
```

---

## 与 GitHub Actions 的配合说明
- 仓库原有的 `.github/workflows/wanliu_daily.yml` 已调整为**每日 23:42（北京时间）云端兜底巡检**：只要当天 NAS 已在 18:00 后同步过当日闭盘快照，云端会自动跳过不打架；若某天家里断网/NAS 关机，云端会自动补抓一次。
- GitHub Actions 页面的 **Run workflow** 手动触发按钮仍然保留可用。
