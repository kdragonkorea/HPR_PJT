from __future__ import annotations

import argparse
import csv
import json
import os
from collections import defaultdict
import re
import ssl
import sys
import time
from dataclasses import dataclass
from datetime import date, datetime
from pathlib import Path
from typing import Any
from urllib import error, request

import certifi


def decode_text(path: Path) -> tuple[str, str]:
    raw = path.read_bytes()
    for enc in ("utf-8-sig", "utf-16", "cp949"):
        try:
            return raw.decode(enc), enc
        except UnicodeDecodeError:
            continue
    raise ValueError(f"지원하지 않는 인코딩입니다: {path}")


def find_header_index(lines: list[str]) -> int:
    for i, line in enumerate(lines):
        if '"예약코드"' in line and '"고객번호"' in line:
            return i
    raise ValueError("CSV 헤더(예약코드/고객번호)를 찾지 못했습니다.")


def day_type_from_date(d: date) -> str:
    return "주말" if d.weekday() >= 5 else "평일"


def parse_yyyymmdd(raw: str) -> date | None:
    raw = (raw or "").strip()
    if re.fullmatch(r"\d{8}", raw):
        return datetime.strptime(raw, "%Y%m%d").date()
    return None


def to_iso_date(raw: str) -> str:
    d = parse_yyyymmdd(raw)
    return d.isoformat() if d else ""


def extract_nights(product_name: str) -> str:
    match = re.search(r"(\d+)\s*박", product_name or "")
    return f"{match.group(1)}박" if match else ""


def format_members_by_reservation(rows: list[dict[str, str]]) -> dict[str, str]:
    stats: dict[str, dict[str, int]] = {}
    for row in rows:
        reservation_code = (row.get("예약코드") or "").strip()
        if not reservation_code:
            continue
        age_raw = (row.get("고객연령") or "").strip()
        try:
            age = int(age_raw)
        except ValueError:
            age = None

        bucket = stats.setdefault(
            reservation_code, {"total": 0, "adult": 0, "child": 0, "infant": 0}
        )
        bucket["total"] += 1
        if age is None:
            continue
        if age < 2:
            bucket["infant"] += 1
        elif age < 13:
            bucket["child"] += 1
        else:
            bucket["adult"] += 1

    result: dict[str, str] = {}
    for code, s in stats.items():
        parts: list[str] = []
        if s["adult"]:
            parts.append(f"성인{s['adult']}")
        if s["child"]:
            parts.append(f"아동{s['child']}")
        if s["infant"]:
            parts.append(f"유아{s['infant']}")
        result[code] = "+".join(parts) if parts else f"{s['total']}인"
    return result


def companions_by_reservation(rows: list[dict[str, str]]) -> dict[str, list[dict[str, Any]]]:
    """동일 예약코드별 동행자 한 명당 한 행(예약순번·고객번호·성별·연령)."""
    buckets: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for row in rows:
        code = (row.get("예약코드") or "").strip()
        if not code:
            continue
        age_raw = (row.get("고객연령") or "").strip()
        try:
            age_val: int | None = int(age_raw)
        except ValueError:
            age_val = None
        seq_raw = (row.get("예약순번") or "").strip()
        try:
            seq_key = int(seq_raw)
        except ValueError:
            seq_key = 9999
        buckets[code].append(
            {
                "예약순번": seq_raw,
                "고객번호": (row.get("고객번호") or "").strip(),
                "성별": (row.get("성별구분코드") or "").strip().upper(),
                "연령": age_val,
                "_seq_key": seq_key,
            }
        )
    out: dict[str, list[dict[str, Any]]] = {}
    for code, items in buckets.items():
        items.sort(key=lambda x: (x["_seq_key"], x["고객번호"]))
        for it in items:
            it.pop("_seq_key", None)
        out[code] = items
    return out


def _age_bucket(age: int | None) -> str | None:
    """프롬프트 연령대: 유아 0–1, 아동 2–12, 청소년 13–18, 성인 19+."""
    if age is None:
        return None
    if age <= 1:
        return "infant"
    if age <= 12:
        return "child"
    if age <= 18:
        return "teen"
    return "adult"


def infer_travel_party_type(product_name: str, companions: list[dict[str, Any]]) -> str:
    """프롬프트의 동행 유형 우선순위에 맞춘 규칙 기반 추론(파이프라인용)."""
    pn = (product_name or "").replace(" ", "")
    if any(k in pn for k in ("두가족", "2가족", "두가족여행")) or "두가족" in (product_name or ""):
        return "복수가족·단체"
    if "두 가족" in (product_name or ""):
        return "복수가족·단체"

    n = len(companions)
    if n <= 1:
        return "판별불가"

    buckets = [_age_bucket(c.get("연령")) for c in companions]
    if all(b is None for b in buckets):
        return "판별불가"

    minor_n = sum(1 for b in buckets if b in ("infant", "child", "teen"))
    adult_n = sum(1 for b in buckets if b == "adult")
    unknown_n = sum(1 for b in buckets if b is None)

    if minor_n >= 1 and adult_n >= 1:
        return "가족(자녀·아이 동반)"
    if minor_n >= 1 and adult_n == 0 and unknown_n == 0:
        return "판별불가"
    if unknown_n > 0 and minor_n >= 1:
        return "가족(자녀·아이 동반)" if adult_n >= 1 else "판별불가"

    ages = [int(c["연령"]) for c in companions if c.get("연령") is not None]
    if len(ages) < n:
        return "판별불가"

    genders = [c.get("성별") or "" for c in companions]
    age_span = max(ages) - min(ages) if ages else 0

    if minor_n == 0:
        if n == 2 and adult_n == 2:
            g1, g2 = genders[0], genders[1]
            a1, a2 = ages[0], ages[1]
            if g1 and g2 and g1 != g2 and abs(a1 - a2) <= 18:
                return "커플"
            if abs(a1 - a2) >= 18:
                return "가족(자녀 없음)"
            return "친구"
        if n >= 3:
            if age_span >= 28:
                return "가족(자녀 없음)"
            return "친구"

    return "판별불가"


def next_year_same_month_day_safe(d: date | None) -> str:
    if d is None:
        return ""
    year = d.year + 1
    month = d.month
    day = min(d.day, 28) if month == 2 else d.day
    try:
        return date(year, month, day).isoformat()
    except ValueError:
        return date(year, month, 1).isoformat()


def months_since(d: date | None, now: date) -> str:
    if d is None:
        return ""
    return str((now.year - d.year) * 12 + (now.month - d.month))


def sanitize_text(value: str, default: str) -> str:
    val = (value or "").strip()
    return val if val else default


@dataclass
class PromptRecord:
    idx: int
    customer_name: str
    previous_product_name: str
    previous_product_type: str
    previous_region: str
    previous_members: str
    previous_departure_date: str
    previous_nights: str
    previous_price_range: str
    previous_satisfaction: str
    travel_party_type: str
    same_reservation_party: list[dict[str, Any]]
    product_name: str
    product_type: str
    region: str
    members: str
    departure_date: str
    nights: str
    price_range: str
    current_time: str
    day_type: str
    months_since_last: str

    def to_payload(self) -> dict[str, Any]:
        return {
            "id": self.idx,
            "customer_name": self.customer_name,
            "previous_product_name": self.previous_product_name,
            "previous_product_type": self.previous_product_type,
            "previous_region": self.previous_region,
            "previous_members": self.previous_members,
            "previous_departure_date": self.previous_departure_date,
            "previous_nights": self.previous_nights,
            "previous_price_range": self.previous_price_range,
            "previous_satisfaction": self.previous_satisfaction,
            "travel_party_type": self.travel_party_type,
            "same_reservation_party": self.same_reservation_party,
            "product_name": self.product_name,
            "product_type": self.product_type,
            "region": self.region,
            "members": self.members,
            "departure_date": self.departure_date,
            "nights": self.nights,
            "price_range": self.price_range,
            "current_time": self.current_time,
            "day_type": self.day_type,
            "months_since_last": self.months_since_last,
        }


def fallback_copy(record: PromptRecord) -> tuple[str, str]:
    title = f"{record.customer_name}님, 그때처럼 {record.region} 다시 떠나요"
    subtitle = (
        f"{record.current_time} {record.day_type}입니다. "
        f"{record.months_since_last}개월 전 {record.previous_region} 여행의 추억을 떠올리며, "
        f"{record.product_name} 상품을 다시 추천드려요."
    )
    return title, subtitle


def strip_fence(text: str) -> str:
    s = text.strip()
    if s.startswith("```"):
        s = re.sub(r"^```[a-zA-Z0-9]*\n", "", s)
        s = re.sub(r"\n```$", "", s)
    return s.strip()


def request_chat_completion(api_key: str, model: str, system_prompt: str, user_prompt: str) -> str:
    body = {
        "model": model,
        "temperature": 0.7,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    data = json.dumps(body).encode("utf-8")
    req = request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=data,
        method="POST",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
    )
    ssl_context = ssl.create_default_context(cafile=certifi.where())
    with request.urlopen(req, timeout=120, context=ssl_context) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    return payload["choices"][0]["message"]["content"]


def build_user_prompt(batch: list[PromptRecord]) -> str:
    payload = [record.to_payload() for record in batch]
    return (
        "아래 records 각각에 대해 프롬프트 규칙을 반드시 지켜 title/subtitle을 생성하세요.\n"
        "`travel_party_type`과 `same_reservation_party`는 data/input/rawdata.csv 동일 예약코드 기준으로 채워졌습니다. "
        "동행 유형에 맞는 톤(가족/커플/친구/자녀동반 등)을 타이틀·서브타이틀에 자연스럽게 반영하세요.\n"
        "출력은 반드시 JSON만 반환하세요. 형식:\n"
        '{ "results": [ { "id": 1, "title": "...", "subtitle": "..." } ] }\n'
        "주의: id 누락 없이 모두 반환하고, title에는 반드시 '{customer_name}님'이 포함되어야 합니다.\n\n"
        f"records:\n{json.dumps(payload, ensure_ascii=False)}"
    )


def parse_results(text: str) -> dict[int, tuple[str, str]]:
    stripped = strip_fence(text)
    data = json.loads(stripped)
    results = data.get("results", [])
    mapped: dict[int, tuple[str, str]] = {}
    for item in results:
        idx = int(item["id"])
        title = str(item.get("title", "")).strip()
        subtitle = str(item.get("subtitle", "")).strip()
        if title and subtitle:
            mapped[idx] = (title, subtitle)
    return mapped


def load_env_local(env_path: Path) -> None:
    if not env_path.exists():
        return
    text = env_path.read_text(encoding="utf-8")
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


def main() -> None:
    parser = argparse.ArgumentParser(description="rawdata.csv에 타이틀/서브타이틀을 생성해 outputdata.csv로 저장")
    parser.add_argument(
        "--root",
        type=Path,
        default=Path(__file__).resolve().parents[1],
        help="프로젝트 루트",
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=None,
        help="입력 rawdata csv 경로 (기본: <root>/data/input/rawdata.csv)",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        help="출력 csv 경로 (기본: <root>/data/output/outputdata.csv)",
    )
    parser.add_argument(
        "--prompt",
        type=Path,
        default=None,
        help="시스템 프롬프트 파일 경로 (기본: <root>/prompts/recommendation-system-prompt.md)",
    )
    parser.add_argument("--model", default="gpt-4.1-mini", help="OpenAI 모델명")
    parser.add_argument("--batch-size", type=int, default=80, help="배치당 레코드 수")
    parser.add_argument("--limit", type=int, default=0, help="테스트용 처리 건수 제한(0이면 전체)")
    args = parser.parse_args()

    root = args.root.resolve()
    input_path = args.input.resolve() if args.input else (root / "data" / "input" / "rawdata.csv")
    output_path = args.output.resolve() if args.output else (root / "data" / "output" / "outputdata.csv")
    prompt_path = args.prompt.resolve() if args.prompt else (root / "prompts/recommendation-system-prompt.md")
    env_local = root / ".env.local"

    load_env_local(env_local)
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("OPENAI_API_KEY가 없습니다. .env.local 또는 환경변수를 확인하세요.")
    if not input_path.exists():
        raise SystemExit(f"입력 파일이 없습니다: {input_path}")
    if not prompt_path.exists():
        raise SystemExit(f"프롬프트 파일이 없습니다: {prompt_path}")

    system_prompt = prompt_path.read_text(encoding="utf-8")
    text, encoding = decode_text(input_path)
    lines = text.splitlines()
    header_idx = find_header_index(lines)
    raw_rows = list(csv.DictReader(lines[header_idx:]))
    if not raw_rows:
        raise SystemExit("처리할 데이터 행이 없습니다.")

    if args.limit > 0:
        raw_rows = raw_rows[: args.limit]

    members_map = format_members_by_reservation(raw_rows)
    party_by_code = companions_by_reservation(raw_rows)
    party_type_by_code: dict[str, str] = {}
    for code, plist in party_by_code.items():
        pname = ""
        for r in raw_rows:
            if (r.get("예약코드") or "").strip() == code:
                pname = (r.get("판매상품명") or "").strip()
                break
        party_type_by_code[code] = infer_travel_party_type(pname, plist)

    now_dt = datetime.now()
    now_date = now_dt.date()
    now_time = now_dt.strftime("%H:%M")
    now_day_type = day_type_from_date(now_date)

    records: list[PromptRecord] = []
    for idx, row in enumerate(raw_rows):
        customer_name = sanitize_text(row.get("고객번호", ""), "고객")
        previous_product_name = (row.get("판매상품명") or "").strip()
        previous_product_type = sanitize_text(row.get("예약속성명", ""), "패키지")
        previous_region = sanitize_text(row.get("한글지역명", ""), "추천 지역")
        reservation_code = (row.get("예약코드") or "").strip()
        previous_members = members_map.get(reservation_code, "동반 1인")
        companions = party_by_code.get(reservation_code, [])
        travel_party_type = party_type_by_code.get(reservation_code, "판별불가")
        previous_departure_date_raw = (row.get("출발일자") or "").strip()
        previous_departure_date = to_iso_date(previous_departure_date_raw)
        previous_departure_date_obj = parse_yyyymmdd(previous_departure_date_raw)
        previous_nights = extract_nights(previous_product_name)
        previous_price_range = ""
        previous_satisfaction = ""

        # 원본에 추천상품 컬럼이 없으므로 "동일 패턴 재추천" 기본값을 구성합니다.
        product_name = sanitize_text(previous_product_name, "맞춤 추천 여행 상품")
        product_type = previous_product_type
        region = previous_region
        members = previous_members
        departure_date = next_year_same_month_day_safe(previous_departure_date_obj)
        nights = sanitize_text(previous_nights, "3박")
        price_range = "합리적인 가격대"
        months_since_last = months_since(previous_departure_date_obj, now_date)

        records.append(
            PromptRecord(
                idx=idx,
                customer_name=customer_name,
                previous_product_name=previous_product_name,
                previous_product_type=previous_product_type,
                previous_region=previous_region,
                previous_members=previous_members,
                previous_departure_date=previous_departure_date,
                previous_nights=previous_nights,
                previous_price_range=previous_price_range,
                previous_satisfaction=previous_satisfaction,
                travel_party_type=travel_party_type,
                same_reservation_party=companions,
                product_name=product_name,
                product_type=product_type,
                region=region,
                members=members,
                departure_date=departure_date,
                nights=nights,
                price_range=price_range,
                current_time=now_time,
                day_type=now_day_type,
                months_since_last=months_since_last,
            )
        )

    generated: dict[int, tuple[str, str]] = {}
    batch_size = max(1, args.batch_size)
    total = len(records)
    total_batches = (total + batch_size - 1) // batch_size
    print(f"[info] source_encoding={encoding}, rows={total}, batch_size={batch_size}, batches={total_batches}")

    for batch_no, start in enumerate(range(0, total, batch_size), start=1):
        batch = records[start : start + batch_size]
        user_prompt = build_user_prompt(batch)
        tries = 0
        parsed: dict[int, tuple[str, str]] = {}
        while tries < 3:
            tries += 1
            try:
                content = request_chat_completion(
                    api_key=api_key,
                    model=args.model,
                    system_prompt=system_prompt,
                    user_prompt=user_prompt,
                )
                parsed = parse_results(content)
                break
            except (json.JSONDecodeError, KeyError, ValueError) as e:
                if tries >= 3:
                    print(f"[warn] batch {batch_no}/{total_batches} 파싱 실패, fallback 사용: {e}")
                else:
                    time.sleep(1.2 * tries)
            except error.HTTPError as e:
                if tries >= 3:
                    print(f"[warn] batch {batch_no}/{total_batches} HTTPError {e.code}, fallback 사용")
                else:
                    time.sleep(1.5 * tries)
            except Exception as e:  # noqa: BLE001
                if tries >= 3:
                    print(f"[warn] batch {batch_no}/{total_batches} 오류({type(e).__name__}), fallback 사용")
                else:
                    time.sleep(1.5 * tries)

        # 누락/실패 건은 안전한 폴백으로 채웁니다.
        for rec in batch:
            if rec.idx in parsed:
                generated[rec.idx] = parsed[rec.idx]
            else:
                generated[rec.idx] = fallback_copy(rec)

        if batch_no % 5 == 0 or batch_no == total_batches:
            print(f"[progress] {batch_no}/{total_batches} batches 완료")
            sys.stdout.flush()

    output_headers = list(raw_rows[0].keys()) + ["타이틀", "서브타이틀"]
    with output_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=output_headers)
        writer.writeheader()
        for i, row in enumerate(raw_rows):
            title, subtitle = generated[i]
            output_row = dict(row)
            output_row["타이틀"] = title
            output_row["서브타이틀"] = subtitle
            writer.writerow(output_row)

    print(f"[done] output: {output_path}")


if __name__ == "__main__":
    main()
