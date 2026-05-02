# Personalized Recommendation (프로토타입)

여행 예약·고객 데이터를 바탕으로 **개인화된 홈/최근 본·찜 UI 카피(타이틀·서브타이틀)**를 보여 주는 **프론트엔드 프로토타입**입니다. 별도의 백엔드 서버나 REST API는 없으며, Next.js 서버 컴포넌트에서 로컬 CSV·JSON을 읽고, 타임라인 등 일부는 코드 내 목업 데이터를 사용합니다.

---

## 기술 스택

| 구분 | 내용 |
|------|------|
| 프레임워크 | [Next.js](https://nextjs.org/) **14** (App Router) |
| UI | [React](https://react.dev/) 18, [TypeScript](https://www.typescriptlang.org/) 5 |
| 스타일 | [Tailwind CSS](https://tailwindcss.com/) 3, PostCSS, Autoprefixer |
| 아이콘 | [lucide-react](https://lucide.dev/) |
| 오프라인 배치 | Python 3 (`scripts/*.py`) — LLM 호출로 CSV 생성 시 사용 |

---

## 프론트엔드와 “백엔드”의 역할

- **프론트엔드**: `app/`, `components/` — 홈(`/`), 최근 본·찜(`/recent`) 화면, 바텀시트·슬라이드 노트 등 인터랙션.
- **서버 츙 데이터 읽기(경량 BFF에 가까움)**: Next의 **서버 컴포넌트**에서 Node `fs`로 `data/output/outputdata.csv`를 읽어 카피 옵션을 만듭니다 (`lib/recent-copy-options.ts`). 이는 **별도 프로세스의 API 서버가 아니라** 빌드/런타임 시 같은 앱 프로세스 안에서 동작합니다.
- **전용 백엔드 API 라우트**: `app/api` 등 **없음**. 인증·DB 연동도 이 저장소 범위에는 포함되지 않습니다.

---

## 데이터가 무엇인지

자세한 경로·역할은 [`data/README.md`](data/README.md)에 정리되어 있습니다. 요약은 다음과 같습니다.

| 데이터 | 용도 |
|--------|------|
| `data/input/rawdata.csv` | 원본 예약·고객 단위 행(파이프라인·LLM 입력 준비 단계의 소스). |
| `data/output/outputdata.csv` | 원본에 **타이틀·서브타이틀·고객명** 등이 채워진 결과. 앱의 **페르소나 A** 드롭다운·`/recent`의 개인화 카피 소스. |
| `data/config/recent-greeting-messages.json` | 방문 시각·공휴일 등에 따른 **인사 문구** 슬롯. |
| `data/intermediate/` | Python 스크립트가 만드는 중간 산출물용(저장소에는 보통 `.gitkeep`만 두고 생성 파일은 gitignore). |

**앱 런타임에서 직접 쓰는 것**은 주로 `outputdata.csv`, `recent-greeting-messages.json`, 그리고 `lib/mock-data.ts`의 **타임라인 목업**입니다.

---

## 오프라인 파이프라인 (LLM·CSV)

- `scripts/prepare_prompt_input.py` — `input/` 기반으로 중간·프롬프트용 정제 데이터 생성.
- `scripts/generate_outputdata_with_llm.py` — `rawdata.csv` 등을 입력으로 받아 **`outputdata.csv`** 생성(외부 LLM API·네트워크 필요).
- `prompts/` — 시스템·예약 기반 추천 등 **프롬프트 원문**(마크다운).  
  예약 기반 프롬프트는 UI 번들용 문자열과 동기화하기 위해 `npm run sync:reservation-prompt`로 `lib/reservation-based-personalized-recommendation-prompt-md.ts`를 갱신합니다(`prebuild`에서 자동 실행).

Node 보조 스크립트: `scripts/check-next-build.mjs`, `scripts/sync-reservation-prompt-to-lib.mjs` 등.

---

## 주요 화면·동작

| 경로 | 설명 |
|------|------|
| `/` | 홈 슬라이드·페르소나(사용자 시나리오) 선택. 사용자 A의 경우 `outputdata.csv`에서 읽은 **카피 옵션 목록**을 사용. |
| `/recent` | 최근 본·찜 탭, 라이브 특가 캐러셀, 바텀시트·슬라이드 노트(기획/정책 문서형 설명). 쿼리 `userid`, `copyKey`로 목업 시나리오·카피 선택. |

타임라인 상품 목록은 **실제 예약 API가 아닌** `lib/mock-data.ts`의 고정 목업입니다.

---

## 로컬 실행

```bash
npm install
npm run dev
```

- 기본 URL: `http://localhost:3000`
- 프로덕션 빌드: `npm run build` → `npm run start`  
  (`build` 전에 예약 프롬프트 동기화 `prebuild`가 실행됩니다.)

개발 중 정적 리소스 404 등은 `next.config.mjs` 주석의 안내를 참고하세요.

---

## 디렉터리 개요 (제3자용)

```
app/              # App Router 페이지·레이아웃
components/       # UI 섹션·recent·home·ui 등
lib/              # CSV 파싱, 카피 타입, 인사말, 목업, 동기화된 프롬프트 문자열 등
data/             # CSV·JSON 입력·출력 (README 참고)
prompts/          # LLM·기획용 마크다운 프롬프트
scripts/          # Python 파이프라인, Node 동기화·검증 스크립트
```

---

## 한 줄 요약

**Next.js 14 + React로 만든 여행 앱 UI 프로토타입**이며, **개인화 문구는 로컬 `outputdata.csv`(및 JSON)**에서 읽고, **원시 예약 데이터와 LLM 생성 파이프라인은 Python 스크립트**로 오프라인에서 다루는 구조입니다. 별도 백엔드 서비스는 없습니다.
