import {
  SLIDE_NOTE_PANEL_BADGE,
  SLIDE_NOTE_PANEL_H2,
  SLIDE_NOTE_PANEL_H3,
  SLIDE_NOTE_PANEL_ROOT,
  SLIDE_NOTE_PANEL_TITLE_ROW,
  SLIDE_NOTE_PANEL_UL,
  SLIDE_NOTE_PANEL_UL_NESTED,
} from "@/lib/recent-slide-note-panel-layout";

const AMPLITUDE_DASHBOARD_URL =
  "https://app.amplitude.com/analytics/Hanatour/dashboard/8b3n7fpd";

export function SlideNoteRationaleContent() {
  return (
    <div className={SLIDE_NOTE_PANEL_ROOT}>
      <div className={SLIDE_NOTE_PANEL_TITLE_ROW}>
        <span className={SLIDE_NOTE_PANEL_BADGE} aria-hidden>
          1
        </span>
        <h2 className={SLIDE_NOTE_PANEL_H2}>
          최근 본 영역 선정
          <span className="sr-only">(슬라이드 노트 1번)</span>
        </h2>
      </div>

      <section className="flex flex-col gap-2">
        <h3 className={SLIDE_NOTE_PANEL_H3}>선정 이유</h3>
        <ul className={SLIDE_NOTE_PANEL_UL}>
          <li>
            <span className="font-medium text-neutral-800">방문 목적</span>
            <ul className={SLIDE_NOTE_PANEL_UL_NESTED}>
              <li>
                이미 본 상품을 탐색·비교하려는 방문이 많아, 챗봇 대비 목적성이
                뚜렷한 영역입니다.
              </li>
            </ul>
          </li>
          <li>
            <span className="font-medium text-neutral-800">유입 규모</span>
            <ul className={SLIDE_NOTE_PANEL_UL_NESTED}>
              <li>일평균 약 2,200명이 방문합니다.</li>
              <li>로그인 대비 비로그인 비중은 약 7:3입니다.</li>
            </ul>
          </li>
          <li>
            <span className="font-medium text-neutral-800">방문 빈도</span>
            <ul className={SLIDE_NOTE_PANEL_UL_NESTED}>
              <li>최근 6개월 기준, 월간 1인당 평균 약 5.9회 방문합니다.</li>
              <li>로그인 사용자는 월 평균 약 6.4회입니다.</li>
              <li>비로그인 사용자는 월 평균 약 2.3회입니다.</li>
            </ul>
          </li>
        </ul>
      </section>

      <section className="flex flex-col gap-2 border-t border-neutral-200/80 pt-3">
        <h3 className={SLIDE_NOTE_PANEL_H3}>서비스 지표</h3>
        <div className="min-w-0 overflow-x-auto rounded-lg border border-neutral-200/90 bg-white">
          <table className="w-full min-w-[42rem] border-collapse text-left text-xs text-neutral-800">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/90">
                <th
                  scope="col"
                  className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                >
                  구분
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                >
                  1회 방문자
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                >
                  2회 이상 방문자
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                >
                  전체 방문자
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                >
                  1인당 방문 회수 (일 평균)
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                >
                  1인당 방문 회수 (주 평균)
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                >
                  1인당 방문 회수 (월 평균)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-neutral-100">
                <th
                  scope="row"
                  className="whitespace-nowrap px-2 py-2 font-medium text-neutral-900"
                >
                  로그인 사용자
                </th>
                <td className="px-2 py-2 tabular-nums text-neutral-800">12,000명</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">18,000명</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">30,000명</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">3.0회</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">4.5회</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">6.4회</td>
              </tr>
              <tr>
                <th
                  scope="row"
                  className="whitespace-nowrap px-2 py-2 font-medium text-neutral-900"
                >
                  비로그인 사용자
                </th>
                <td className="px-2 py-2 tabular-nums text-neutral-800">8,000명</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">3,000명</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">11,000명</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">1.8회</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">2.1회</td>
                <td className="px-2 py-2 tabular-nums text-neutral-800">2.3회</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul className={SLIDE_NOTE_PANEL_UL}>
          <li>
            <span className="font-medium text-neutral-800">집계·출처</span>
            <ul className={SLIDE_NOTE_PANEL_UL_NESTED}>
              <li>26년 4월 29일 기준, 최근 30일 데이터로 집계했습니다.</li>
              <li>
                <span className="text-neutral-600">데이터 출처: Amplitude (링크 — </span>
                <a
                  href={AMPLITUDE_DASHBOARD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all font-medium text-[var(--app-accent)] underline decoration-[var(--app-accent)]/40 underline-offset-2 hover:decoration-[var(--app-accent)]"
                >
                  {AMPLITUDE_DASHBOARD_URL}
                </a>
                <span className="text-neutral-600">)</span>
              </li>
            </ul>
          </li>
        </ul>
      </section>
    </div>
  );
}
