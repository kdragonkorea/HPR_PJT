# 데이터 폴더

## 레이아웃

| 경로 | 용도 |
|------|------|
| **`input/rawdata.csv`** | 원본 예약·고객 데이터(LLM 파이프라인 입력 전 단계). |
| **`output/outputdata.csv`** | 타이틀·서브타이틀이 채워진 결과. 앱의 `getUserARecentCopyOptions()`(드롭다운·`/recent` 카피)가 읽는 소스. |
| **`config/recent-greeting-messages.json`** | `최근 본/찜` 방문 시각 기준 인사 문구(공휴일·시간대). `lib/recent-greeting-messages.ts`에서 import. |
| **`intermediate/`** | `scripts/prepare_prompt_input.py` 실행 시 생성되는 정제·프롬프트용 CSV 등. 저장소에는 `.gitkeep`만 두고, 생성 파일은 `.gitignore`로 제외합니다. |

## 스크립트

- `scripts/prepare_prompt_input.py` — `input/` → `intermediate/`
- `scripts/generate_outputdata_with_llm.py` — `input/rawdata.csv` → `output/outputdata.csv` (기본 경로)
