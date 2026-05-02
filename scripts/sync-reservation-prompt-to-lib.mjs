/**
 * prompts/reservation-based-personalized-recommendation-prompt.md
 * → lib/reservation-based-personalized-recommendation-prompt-md.ts
 *
 * 마크다운에 삼중 백틱 블록이 있어 템플릿 리터럴로는 넣기 어렵고, 클라이언트 번들에는
 * 문자열 상수가 필요하므로 JSON.stringify로 이스케이프한 한 줄을 씁니다.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const mdPath = path.join(
  root,
  "prompts",
  "reservation-based-personalized-recommendation-prompt.md",
);
const outPath = path.join(
  root,
  "lib",
  "reservation-based-personalized-recommendation-prompt-md.ts",
);

const md = fs.readFileSync(mdPath, "utf8");
const out =
  "/** 원문: prompts/reservation-based-personalized-recommendation-prompt.md — 수정 후 `npm run sync:reservation-prompt` 실행 */\n" +
  "export const RESERVATION_BASED_PERSONALIZED_RECOMMENDATION_PROMPT_MD = " +
  JSON.stringify(md) +
  ";\n";

fs.writeFileSync(outPath, out, "utf8");
console.log("Wrote", path.relative(root, outPath));
