#!/usr/bin/env python3
"""Check user-supplied background music assets against the manifest."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / "public" / "assets" / "audio" / "bgm"
PHASE_ONE = {
    "jieyuan-zhiyi", "jinshan-he", "zhen-jing", "xi-jing-shi",
    "qiao-zhu-ba-fang", "lai-zhe-ke-zhui", "ji-rang-ge", "can-juan",
    "shou-ju-wei-yi", "du-guan-shan", "jiang-jin-jiu", "xiang-feng-shi-yu",
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()
    manifest = json.loads((ASSET_DIR / "manifest.json").read_text(encoding="utf-8"))
    missing = []
    for item in manifest:
        path = ROOT / "public" / item["file"]
        if not path.is_file():
            missing.append(item["id"])
    print(f"manifest tracks: {len(manifest)}")
    print(f"missing files: {len(missing)}")
    for track_id in missing:
        print(f"- {track_id}: {track_id}.mp3")
    if args.strict and PHASE_ONE.intersection(missing):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
