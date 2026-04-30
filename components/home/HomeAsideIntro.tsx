export function HomeAsideIntro() {
  return (
    <aside className="flex min-h-0 w-full flex-[3] flex-col border-t border-neutral-200/80 bg-white lg:min-h-dvh lg:border-l lg:border-t-0">
      <div className="flex flex-1 flex-col px-8 py-10 lg:px-14 lg:py-12">
        <div className="min-h-[min(60vh,520px)] flex-1 overflow-y-auto rounded-lg border border-dashed border-neutral-200 bg-[#fafbfc] px-3 py-3 shadow-sm">
          <h2 className="m-0 text-base font-semibold leading-snug text-neutral-900">
            시뮬레이션 안내
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            왼쪽은 모바일 뷰포트에 맞춘 프로토타입 화면입니다. 사용자 유형을 고른
            뒤 최근 본 페이지로 이동합니다.
          </p>

          <h3 className="m-0 mb-2 mt-4 text-base font-semibold leading-snug text-neutral-900">
            사용자 정의
          </h3>
          <div className="min-w-0 overflow-x-auto rounded-lg border border-neutral-200 bg-white">
            <table className="w-full min-w-[36rem] border-collapse text-left text-xs text-neutral-800">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50/90">
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                  >
                    명칭
                  </th>
                  <th
                    scope="col"
                    className="min-w-[12rem] px-2 py-2 font-semibold text-neutral-900"
                  >
                    설명
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                  >
                    로그인
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                  >
                    예약이력
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900"
                  >
                    분석로그
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-neutral-100">
                  <th scope="row" className="whitespace-nowrap px-2 py-2 font-medium text-neutral-900">
                    (A) 여행 경험자
                  </th>
                  <td className="px-2 py-2 leading-snug">
                    하나투어 여행을 예약 후 여행을 다녀온 경험이 있는 로그인 사용자
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">로그인</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">Yes</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">Yes</td>
                </tr>
                <tr className="border-b border-neutral-100">
                  <th scope="row" className="whitespace-nowrap px-2 py-2 font-medium text-neutral-900">
                    (B) 여행 탐색자
                  </th>
                  <td className="px-2 py-2 leading-snug">
                    하나투어 예약여부를 알 수 없지만, 여행 탐색 기록이 있는 로그인
                    사용자
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">로그인</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">No</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">Yes</td>
                </tr>
                <tr className="border-b border-neutral-100">
                  <th scope="row" className="whitespace-nowrap px-2 py-2 font-medium text-neutral-900">
                    (C) 신규 가입자
                  </th>
                  <td className="px-2 py-2 leading-snug">
                    하나투어 가입 후 로그인된 사용자이지만 아직 여행 탐색 기록이 없는
                    로그인 사용자
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">로그인</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">No</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">No</td>
                </tr>
                <tr className="border-b border-neutral-100">
                  <th scope="row" className="whitespace-nowrap px-2 py-2 font-medium text-neutral-900">
                    (D) 비회원 탐색자
                  </th>
                  <td className="px-2 py-2 leading-snug">
                    회원 여부를 알 수 없지만 여행 탐색 기록이 있는 비로그인 사용자
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">비로그인</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">No</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">Yes</td>
                </tr>
                <tr>
                  <th scope="row" className="whitespace-nowrap px-2 py-2 font-medium text-neutral-900">
                    (E) 첫 방문자
                  </th>
                  <td className="px-2 py-2 leading-snug">
                    회원 여부를 알 수 없는 막 들어온 비로그인 사용자
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">비로그인</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">No</td>
                  <td className="whitespace-nowrap px-2 py-2 tabular-nums">No</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </aside>
  );
}
