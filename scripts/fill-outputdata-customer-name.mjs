/**
 * outputdata.csv 헤더에 `고객명` 열(고객번호 다음)을 넣고,
 * 행마다 한글 3글자 성명의 가운데를 *로 가린 값을 채웁니다.
 * 실행: node scripts/fill-outputdata-customer-name.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const csvPath = path.join(root, "data", "output", "outputdata.csv");

/** 한글 3음절 이름 풀 — 가운데 글자는 *로 마스킹해 저장 */
const NAMES_3 = [
  "홍길동",
  "김민수",
  "이서연",
  "박지훈",
  "최나래",
  "정도윤",
  "강하늘",
  "윤서아",
  "임태현",
  "한소희",
  "오민재",
  "서유진",
  "조은비",
  "신재훈",
  "권민지",
  "황보름",
  "안서준",
  "송나은",
  "백도현",
  "류민호",
  "고은찬",
  "문서연",
  "양지후",
  "구민석",
  "남서아",
  "배하린",
  "하민우",
  "탁도윤",
  "라서현",
  "표지원",
];

function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuote = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuote && i + 1 < line.length && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuote = !inQuote;
      }
      continue;
    }
    if (ch === "," && !inQuote) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function hashId(id) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return h;
}

function maskCustomerName(fullName) {
  const chars = [...fullName];
  if (chars.length !== 3) {
    if (chars.length < 2) return fullName;
    return `${chars[0]}*${chars[chars.length - 1] ?? ""}`;
  }
  return `${chars[0]}*${chars[2]}`;
}

function maskedNameForCustomerId(customerId) {
  const idx = Math.abs(hashId(customerId)) % NAMES_3.length;
  return maskCustomerName(NAMES_3[idx]);
}

function serializeField(f) {
  if (/[",\n\r]/.test(f)) return `"${String(f).replace(/"/g, '""')}"`;
  return String(f);
}

function serializeRow(cols) {
  return cols.map(serializeField).join(",");
}

const raw = readFileSync(csvPath, "utf8");
const lines = raw.split(/\r?\n/).filter((l) => l.length > 0);
if (lines.length < 2) {
  console.error("No data rows");
  process.exit(1);
}

const headerCols = parseCsvLine(lines[0]);
const idxCustomerNo = headerCols.indexOf("고객번호");
if (idxCustomerNo < 0) {
  console.error("고객번호 column missing");
  process.exit(1);
}
if (headerCols.includes("고객명")) {
  console.error("고객명 column already exists; abort");
  process.exit(1);
}

const newHeader = [
  ...headerCols.slice(0, idxCustomerNo + 1),
  "고객명",
  ...headerCols.slice(idxCustomerNo + 1),
];

const outLines = [serializeRow(newHeader)];
for (let r = 1; r < lines.length; r += 1) {
  const cols = parseCsvLine(lines[r]);
  if (cols.length !== headerCols.length) {
    console.error(`Row ${r + 1}: column count ${cols.length} !== ${headerCols.length}`);
    process.exit(1);
  }
  const customerId = (cols[idxCustomerNo] ?? "").trim();
  const masked = maskedNameForCustomerId(customerId || `row-${r}`);
  const next = [
    ...cols.slice(0, idxCustomerNo + 1),
    masked,
    ...cols.slice(idxCustomerNo + 1),
  ];
  outLines.push(serializeRow(next));
}

writeFileSync(csvPath, `${outLines.join("\n")}\n`, "utf8");
console.log("Wrote", outLines.length - 1, "data rows + header to", csvPath);
