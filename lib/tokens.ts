/**
 * 디자인 토큰 (HEX).
 * `app/globals.css` 의 `:root` 변수와 **동일 값**을 유지합니다.
 * Tailwind에서는 `bg-[var(--app-surface)]` 형태로 사용합니다.
 */
export const HEX = {
  background: "#FFFFFF",
  primaryText: "#000000",
  secondaryText: "#666666",
  mutedText: "#999999",
  timelineLine: "#E5E7EB",
  accentPurple: "#5E35B1",
  fabBlue: "#2563EB",
  borderLight: "#E5E7EB",
  badgeGradientFrom: "#7C3AED",
  badgeGradientTo: "#3B82F6",
  linkBlue: "#2563EB",
} as const;

/** CSS 커스텀 프로퍼티 이름 (globals.css 에 정의) */
export const VAR = {
  appGutterX: "--app-gutter-x",
  appSurface: "--app-surface",
  appPrimaryText: "--app-primary-text",
  appSecondaryText: "--app-secondary-text",
  appMutedText: "--app-muted-text",
  appTimeline: "--app-timeline",
  appAccent: "--app-accent",
  fabBlue: "--fab-blue",
  appBorder: "--app-border",
  badgeFrom: "--badge-from",
  badgeTo: "--badge-to",
  linkBlue: "--app-link",
} as const;
