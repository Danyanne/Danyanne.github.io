#!/usr/bin/env python3
"""Fetch Substack RSS feed and write data/substack.json for Hugo."""

import email.utils
import html
import json
import os
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HUGO_TOML = ROOT / "hugo.toml"
OUT_FILE = ROOT / "data" / "substack.json"


def get_substack_url() -> str:
    env_url = os.environ.get("SUBSTACK_URL", "").strip()
    if env_url:
        return env_url.rstrip("/")
    if HUGO_TOML.exists():
        text = HUGO_TOML.read_text(encoding="utf-8")
        m = re.search(r'^\s*substack\s*=\s*"([^"]*)"', text, re.MULTILINE)
        if m and m.group(1).strip():
            return m.group(1).strip().rstrip("/")
    return ""


def strip_html(raw: str) -> str:
    clean = re.sub(r"<[^>]+>", " ", raw or "")
    clean = html.unescape(clean)
    clean = re.sub(r"\s+", " ", clean).strip()
    if len(clean) > 160:
        clean = clean[:157].rsplit(" ", 1)[0] + "…"
    return clean


def parse_date(pub_date: str) -> str:
    if not pub_date:
        return ""
    try:
        dt = email.utils.parsedate_to_datetime(pub_date)
        return dt.strftime("%Y-%m-%d")
    except Exception:
        return ""


def main() -> int:
    base_url = get_substack_url()
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    if not base_url:
        if not OUT_FILE.exists():
            OUT_FILE.write_text("[]\n", encoding="utf-8")
        print("No substack URL configured in hugo.toml; skipping sync.")
        return 0

    feed_url = base_url if base_url.endswith("/feed") else f"{base_url}/feed"
    req = urllib.request.Request(
        feed_url,
        headers={"User-Agent": "Mozilla/5.0 (Hugo Substack Sync)"},
    )

    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            xml_bytes = resp.read()
    except Exception as exc:
        print(f"Warning: could not fetch {feed_url}: {exc}", file=sys.stderr)
        if not OUT_FILE.exists():
            OUT_FILE.write_text("[]\n", encoding="utf-8")
        return 0

    root = ET.fromstring(xml_bytes)
    items = []
    for item in root.findall("./channel/item"):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        pub_date = parse_date(item.findtext("pubDate") or "")
        summary = strip_html(item.findtext("description") or "")
        if title and link:
            items.append(
                {
                    "title": title,
                    "url": link,
                    "date": pub_date,
                    "summary": summary,
                    "tags": ["substack"],
                }
            )

    items.sort(key=lambda x: x["date"], reverse=True)
    OUT_FILE.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Synced {len(items)} Substack posts from {feed_url} -> {OUT_FILE}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
