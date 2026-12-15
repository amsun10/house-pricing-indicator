#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
南京网上房地产 (www.njhouse.com.cn) 共享 HTTP 会话与重试客户端
仅使用 Python 标准库（自动携带 Cookie、支持 gzip 解压、浏览器请求头与退避重试）。
"""

import gzip
import http.cookiejar
import ssl
import time
import urllib.parse
import urllib.request
import zlib


DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    "Accept-Encoding": "gzip, deflate",
    "Connection": "keep-alive",
}


def create_ssl_context():
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def create_session_opener():
    """创建带 CookieJar 与宽松 SSL 上下文的 urllib Opener。"""
    cj = http.cookiejar.CookieJar()
    ctx = create_ssl_context()
    return urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(cj),
        urllib.request.HTTPSHandler(context=ctx),
    )


def _decode_body(resp):
    raw = resp.read()
    encoding = (resp.headers.get("Content-Encoding") or "").lower()
    if "gzip" in encoding:
        raw = gzip.decompress(raw)
    elif "deflate" in encoding:
        try:
            raw = zlib.decompress(raw)
        except zlib.error:
            raw = zlib.decompress(raw, -zlib.MAX_WBITS)
    return raw.decode("utf-8", errors="ignore")


def fetch_text(
    url,
    expected_marker=None,
    retries=4,
    timeout=25,
    opener=None,
    referer=None,
    extra_headers=None,
):
    """通用 GET 抓取：支持会话 Cookie、gzip 解压、内容校验与退避重试。"""
    client = opener or create_session_opener()
    headers = dict(DEFAULT_HEADERS)
    if referer:
        headers["Referer"] = referer
    if extra_headers:
        headers.update(extra_headers)

    last_err = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(url, headers=headers)
            with client.open(req, timeout=timeout) as resp:
                html = _decode_body(resp)
                if expected_marker and expected_marker not in html:
                    raise ValueError(f"页面内容未包含预期标识: {expected_marker}")
                return html
        except Exception as exc:
            last_err = exc
            print(f"[Warn] 请求 {url} 第 {attempt}/{retries} 次失败: {exc}")
            if attempt < retries:
                time.sleep(min(attempt * 3, 12))
    raise RuntimeError(f"连续 {retries} 次请求 {url} 失败: {last_err}")


def post_form(
    url,
    form_data,
    retries=4,
    timeout=25,
    opener=None,
    referer=None,
):
    """通用 POST 表单请求（带退避重试与 gzip 支持）。"""
    client = opener or create_session_opener()
    headers = dict(DEFAULT_HEADERS)
    headers["Content-Type"] = "application/x-www-form-urlencoded; charset=UTF-8"
    headers["Accept"] = "application/json, text/javascript, */*; q=0.01"
    headers["X-Requested-With"] = "XMLHttpRequest"
    if referer:
        headers["Referer"] = referer

    payload = urllib.parse.urlencode(form_data).encode("utf-8")
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(url, data=payload, headers=headers)
            with client.open(req, timeout=timeout) as resp:
                return _decode_body(resp)
        except Exception as exc:
            last_err = exc
            print(f"[Warn] POST {url} 第 {attempt}/{retries} 次失败: {exc}")
            if attempt < retries:
                time.sleep(min(attempt * 3, 12))
    raise RuntimeError(f"连续 {retries} 次 POST {url} 失败: {last_err}")
