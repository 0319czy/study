#!/usr/bin/env python3
"""读传感器 CSV,统计温湿度,输出 JSON 与 CSV 摘要。

行号约定:文件第 1 行是表头;第 2 行开始是数据行 1。
仅使用 Python 3.12 标准库,无第三方依赖。
"""
from __future__ import annotations

import argparse
import csv
import json
import statistics
from pathlib import Path

REQUIRED = ("timestamp", "temp_c", "hum_pct")
LIMITS = {"temp_c": (-40.0, 125.0), "hum_pct": (0.0, 100.0)}


class BadRow(Exception):
    """一行数据不合法;message 直接展示给用户。"""


def parse_row(row: dict[str, str]) -> dict[str, float | str]:
    for key in REQUIRED:
        if not row.get(key, "").strip():
            raise BadRow(f"{key} 为空")

    values: dict[str, float] = {}
    for key in ("temp_c", "hum_pct"):
        raw = row[key].strip()
        try:
            values[key] = float(raw)
        except ValueError:
            raise BadRow(f"{key} 不是数字: {raw!r}") from None

    for key, (low, high) in LIMITS.items():
        if not low <= values[key] <= high:
            raise BadRow(f"{key} 超出 {low:g}..{high:g}: {values[key]}")

    return {"timestamp": row["timestamp"].strip(), **values}


def load_rows(path: Path) -> tuple[list[dict], list[dict]]:
    valid: list[dict] = []
    bad: list[dict] = []
    with path.open(newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        if reader.fieldnames is None:
            raise SystemExit("CSV 没有表头")
        missing = [k for k in REQUIRED if k not in reader.fieldnames]
        if missing:
            raise SystemExit(f"缺少列: {missing};实际表头: {reader.fieldnames}")
        for file_line, row in enumerate(reader, start=2):
            data_row = file_line - 1
            try:
                valid.append(parse_row(row))
            except BadRow as exc:
                bad.append({
                    "file_line": file_line,
                    "data_row": data_row,
                    "reason": str(exc),
                    "row": {k: row.get(k, "") for k in REQUIRED},
                })
    return valid, bad


def summarize(values: list[float]) -> dict[str, float | int]:
    return {
        "count": len(values),
        "min": min(values),
        "max": max(values),
        "mean": round(statistics.mean(values), 4),
        "median": round(statistics.median(values), 4),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="传感器 CSV → 统计 JSON/CSV")
    parser.add_argument("input", type=Path, help="输入 CSV")
    parser.add_argument("--json", type=Path, default=Path("summary.json"), help="统计 JSON 输出")
    parser.add_argument("--csv", type=Path, default=Path("summary.csv"), help="统计 CSV 输出")
    parser.add_argument("--min-temp", type=float, default=None, help="只统计温度不低于该值的行")
    args = parser.parse_args()

    if not args.input.exists():
        raise SystemExit(f"输入文件不存在: {args.input}")

    valid, bad = load_rows(args.input)
    original_valid = len(valid)
    filtered = 0
    if args.min_temp is not None:
        valid = [r for r in valid if r["temp_c"] >= args.min_temp]
        filtered = original_valid - len(valid)

    if not valid:
        raise SystemExit("没有有效行,无法统计")

    summary = {
        "input": str(args.input),
        "header_line": 1,
        "total_rows": original_valid + len(bad),
        "valid_rows": len(valid),
        "invalid_rows": len(bad),
        "filtered_by_min_temp": filtered,
        "stats": {
            "temp_c": summarize([r["temp_c"] for r in valid]),
            "hum_pct": summarize([r["hum_pct"] for r in valid]),
        },
        "bad_rows": bad,
    }
    args.json.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    with args.csv.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["metric", "count", "min", "max", "mean", "median"])
        for key in ("temp_c", "hum_pct"):
            s = summary["stats"][key]
            writer.writerow([key, s["count"], s["min"], s["max"], s["mean"], s["median"]])

    print(f"读取: {args.input}")
    print(f"总行: {original_valid + len(bad)};有效: {len(valid)};坏行: {len(bad)};min-temp 过滤: {filtered}")
    if bad:
        print("坏行:")
        for item in bad:
            print(f"  文件第 {item['file_line']} 行(数据行 {item['data_row']}): {item['reason']}")
    for key in ("temp_c", "hum_pct"):
        s = summary["stats"][key]
        print(f"{key}: n={s['count']} min={s['min']} max={s['max']} mean={s['mean']} median={s['median']}")
    print(f"已写: {args.json}")
    print(f"已写: {args.csv}")


if __name__ == "__main__":
    main()
