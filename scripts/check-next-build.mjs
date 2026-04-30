import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const buildId = path.join(root, ".next", "BUILD_ID");

if (!fs.existsSync(buildId)) {
  console.error(
    "[오류] .next/BUILD_ID 가 없습니다. 프로덕션 실행 전에 `npm run build` 를 먼저 실행하세요.",
  );
  process.exit(1);
}
