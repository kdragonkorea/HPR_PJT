/** 우측 기획 노트 패널이 뷰에 들어오도록 스크롤 */
export function scrollSlideNotePanelIntoView() {
  window.requestAnimationFrame(() => {
    document.getElementById("recent-slide-note-panel")?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  });
}
