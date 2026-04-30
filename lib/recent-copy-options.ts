import { readFile } from "node:fs/promises";
import path from "node:path";
import type { RecentCopyOption } from "@/lib/recent-copy-types";
import { buildPersonalizedTitle } from "@/lib/recent-copy-title";

const FALLBACK_OPTION: RecentCopyOption = {
  id: "fallback-0",
  customerName: "홍*동",
  title: "홍*동님, 작년 다낭 여행 기억나세요?",
  subtitle:
    "나른한 오후시간 피곤하시죠? 작년 6월 가족 여행으로 다녀온 다낭 패키지, 다시 추천해드릴게요",
};

function decodeCsvBuffer(buffer: Buffer): string {
  if (buffer.length >= 2) {
    const bom0 = buffer[0];
    const bom1 = buffer[1];
    // UTF-16 LE BOM
    if (bom0 === 0xff && bom1 === 0xfe) return buffer.toString("utf16le");
    // UTF-16 BE BOM -> swap bytes then decode
    if (bom0 === 0xfe && bom1 === 0xff) {
      const swapped = Buffer.from(buffer);
      swapped.swap16();
      return swapped.toString("utf16le");
    }
  }
  return buffer.toString("utf8");
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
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

export async function getUserARecentCopyOptions(): Promise<RecentCopyOption[]> {
  const csvPath = path.join(
    process.cwd(),
    "data",
    "output",
    "outputdata.csv",
  );
  try {
    const buffer = await readFile(csvPath);
    const text = decodeCsvBuffer(buffer);
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length < 2) return [FALLBACK_OPTION];

    const headers = parseCsvLine(lines[0]);
    const titleIdx = headers.indexOf("타이틀");
    const subtitleIdx = headers.indexOf("서브타이틀");
    const customerNameIdx = headers.indexOf("고객명");
    if (titleIdx < 0 || subtitleIdx < 0) return [FALLBACK_OPTION];

    const options: RecentCopyOption[] = [];
    for (let i = 1; i < lines.length; i += 1) {
      const cols = parseCsvLine(lines[i]);
      const titleRaw = (cols[titleIdx] ?? "").trim();
      const subtitle = (cols[subtitleIdx] ?? "").trim();
      if (!titleRaw || !subtitle) continue;
      const customerName =
        customerNameIdx >= 0 ? (cols[customerNameIdx] ?? "").trim() : "";
      const title = buildPersonalizedTitle(
        customerName || undefined,
        titleRaw,
      );
      options.push({
        id: `output-${i}`,
        customerName: customerName || undefined,
        title,
        subtitle,
      });
    }

    return options.length > 0 ? options : [FALLBACK_OPTION];
  } catch {
    return [FALLBACK_OPTION];
  }
}

export function getRecentCopyById(
  options: RecentCopyOption[],
  id: string | null | undefined,
): RecentCopyOption | null {
  if (!id) return options[0] ?? null;
  return options.find((option) => option.id === id) ?? (options[0] ?? null);
}
