from __future__ import annotations

import argparse
import csv
import re
from datetime import datetime
from pathlib import Path


def decode_text(path: Path) -> tuple[str, str]:
    raw = path.read_bytes()
    for enc in ("utf-8-sig", "utf-16", "cp949"):
        try:
            return raw.decode(enc), enc
        except UnicodeDecodeError:
            continue
    raise ValueError("Unable to decode csv file with utf-8-sig/utf-16/cp949")


def find_header_index(lines: list[str]) -> int:
    for i, line in enumerate(lines):
        if '"예약코드"' in line and '"고객번호"' in line:
            return i
    raise ValueError("Header row not found")


def build_reservation_member_stats(rows: list[dict[str, str]]) -> dict[str, dict[str, int]]:
    stats: dict[str, dict[str, int]] = {}
    for row in rows:
        code = (row.get("예약코드") or "").strip()
        if not code:
            continue
        age_raw = (row.get("고객연령") or "").strip()
        try:
            age = int(age_raw)
        except ValueError:
            age = None

        bucket = stats.setdefault(code, {"total": 0, "adult": 0, "child": 0, "infant": 0})
        bucket["total"] += 1
        if age is None:
            continue
        if age < 2:
            bucket["infant"] += 1
        elif age < 13:
            bucket["child"] += 1
        else:
            bucket["adult"] += 1
    return stats


def format_members(stat: dict[str, int] | None) -> str:
    if not stat:
        return ""
    parts: list[str] = []
    if stat.get("adult"):
        parts.append(f"성인{stat['adult']}")
    if stat.get("child"):
        parts.append(f"아동{stat['child']}")
    if stat.get("infant"):
        parts.append(f"유아{stat['infant']}")
    if parts:
        return "+".join(parts)
    return f"{stat.get('total', 0)}인"


def to_iso_date(raw_yyyymmdd: str) -> str:
    if re.fullmatch(r"\d{8}", raw_yyyymmdd):
        return datetime.strptime(raw_yyyymmdd, "%Y%m%d").date().isoformat()
    return ""


def extract_nights(product_name: str) -> str:
    match = re.search(r"(\d+)\s*박", product_name)
    return f"{match.group(1)}박" if match else ""


def build_clean_rows(
    rows: list[dict[str, str]], res_stats: dict[str, dict[str, int]]
) -> list[dict[str, str]]:
    seen: set[tuple[str, str]] = set()
    clean_rows: list[dict[str, str]] = []

    for row in rows:
        customer_id = (row.get("고객번호") or "").strip()
        reservation_code = (row.get("예약코드") or "").strip()
        if not customer_id or not reservation_code:
            continue

        dedupe_key = (customer_id, reservation_code)
        if dedupe_key in seen:
            continue
        seen.add(dedupe_key)

        product_name = (row.get("판매상품명") or "").strip()
        clean_rows.append(
            {
                "customer_id": customer_id,
                "reservation_code": reservation_code,
                "previous_product_name": product_name,
                "previous_product_type": (row.get("예약속성명") or "").strip(),
                "previous_region": (row.get("한글지역명") or "").strip(),
                "previous_members": format_members(res_stats.get(reservation_code)),
                "previous_departure_date": to_iso_date((row.get("출발일자") or "").strip()),
                "previous_nights": extract_nights(product_name),
                "previous_price_range": "",
                "previous_satisfaction": "",
            }
        )

    clean_rows.sort(key=lambda x: (x["customer_id"], x["previous_departure_date"], x["reservation_code"]))
    return clean_rows


def build_prompt_rows(clean_rows: list[dict[str, str]]) -> list[dict[str, str]]:
    by_customer: dict[str, dict[str, str]] = {}
    for row in clean_rows:
        customer_id = row["customer_id"]
        cur = by_customer.get(customer_id)
        if cur is None or row["previous_departure_date"] > cur["previous_departure_date"]:
            by_customer[customer_id] = row

    now = datetime.now()
    day_type = "주말" if now.weekday() >= 5 else "평일"
    current_time = now.strftime("%H:%M")
    today = now.date()

    prompt_rows: list[dict[str, str]] = []
    for customer_id, previous in by_customer.items():
        dep_date = previous["previous_departure_date"]
        months_since_last = ""
        if dep_date:
            d = datetime.strptime(dep_date, "%Y-%m-%d").date()
            months_since_last = str((today.year - d.year) * 12 + (today.month - d.month))

        prompt_rows.append(
            {
                "customer_name": customer_id,
                "previous_product_name": previous["previous_product_name"],
                "previous_product_type": previous["previous_product_type"],
                "previous_region": previous["previous_region"],
                "previous_members": previous["previous_members"],
                "previous_departure_date": previous["previous_departure_date"],
                "previous_nights": previous["previous_nights"],
                "previous_price_range": previous["previous_price_range"],
                "previous_satisfaction": previous["previous_satisfaction"],
                "product_name": "",
                "product_type": "",
                "region": "",
                "members": "",
                "departure_date": "",
                "nights": "",
                "price_range": "",
                "current_time": current_time,
                "day_type": day_type,
                "months_since_last": months_since_last,
            }
        )

    prompt_rows.sort(key=lambda x: x["customer_name"])
    return prompt_rows


def write_csv(path: Path, rows: list[dict[str, str]]) -> None:
    if not rows:
        raise ValueError(f"No rows to write: {path}")
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare prompt-ready csv from reservation history")
    parser.add_argument(
        "--source",
        type=Path,
        default=None,
        help="Source reservation csv path. If omitted, data/input/rawdata.csv (또는 data/input/*.csv 중 첫 파일).",
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=Path(__file__).resolve().parents[1],
        help="Project root path",
    )
    args = parser.parse_args()

    root = args.root.resolve()

    def resolve_default_source() -> Path:
        if args.source:
            return args.source.resolve()
        candidate = root / "data" / "input" / "rawdata.csv"
        if candidate.exists():
            return candidate
        input_csvs = sorted((root / "data" / "input").glob("*.csv"))
        if input_csvs:
            return input_csvs[0]
        raise SystemExit(
            "소스 CSV를 찾을 수 없습니다. data/input/rawdata.csv를 두거나 --source로 경로를 지정하세요."
        )

    source = resolve_default_source()
    out_dir = root / "data" / "intermediate"
    out_dir.mkdir(parents=True, exist_ok=True)

    text, source_encoding = decode_text(source)
    lines = text.splitlines()
    rows = list(csv.DictReader(lines[find_header_index(lines) :]))

    res_stats = build_reservation_member_stats(rows)
    clean_rows = build_clean_rows(rows, res_stats)
    prompt_rows = build_prompt_rows(clean_rows)

    clean_csv = out_dir / "reservation_history_clean.csv"
    prompt_csv = out_dir / "prompt_input_ready.csv"
    write_csv(clean_csv, clean_rows)
    write_csv(prompt_csv, prompt_rows)

    generated_at = datetime.now().isoformat(timespec="seconds")
    readme = out_dir / "README.md"
    readme.write_text(
        "\n".join(
            [
                "# 예약완료현황 정제 결과",
                "",
                f"- source: {source.name}",
                f"- source_encoding: {source_encoding}",
                f"- generated_at: {generated_at}",
                "",
                "## 생성 파일",
                "- `reservation_history_clean.csv`",
                "  - 메타 라인 제거 + 헤더 기준 파싱",
                "  - 고객-예약 단위 중복 제거 (`customer_id`, `reservation_code`)",
                "  - 프롬프트 이전예약 필드명으로 컬럼 매핑",
                "- `prompt_input_ready.csv`",
                "  - 고객별 최신 예약 1건 기준",
                "  - 시스템 프롬프트 입력 키와 동일한 컬럼 구성",
                "  - 추천상품 컬럼(`product_name` 등)은 후속 처리용 빈 값",
                "",
                "## 데이터 주의사항",
                "- 원본에 고객 실명이 없어 `customer_name`에는 고객번호를 넣음",
                "- 원본에 가격대/만족도가 없어 `previous_price_range`, `previous_satisfaction`는 빈 값",
                "- `previous_nights`는 상품명 내 `N박` 패턴이 있는 경우만 추출",
                "- `previous_members`는 예약코드 단위 연령 집계(성인/아동/유아) 기준",
            ]
        ),
        encoding="utf-8",
    )

    print(f"source: {source.name}")
    print(f"source_encoding: {source_encoding}")
    print(f"rows(raw): {len(rows)}")
    print(f"rows(clean): {len(clean_rows)}")
    print(f"customers(prompt rows): {len(prompt_rows)}")
    print(f"out: {clean_csv.relative_to(root)}")
    print(f"out: {prompt_csv.relative_to(root)}")
    print(f"out: {readme.relative_to(root)}")


if __name__ == "__main__":
    main()
