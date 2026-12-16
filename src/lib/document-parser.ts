const MAX_EXTRACTED_TEXT = 1_500_000;
const CHUNK_SIZE = 1400;
const CHUNK_OVERLAP = 180;
const SUPPORTED = [".pdf",".docx",".xlsx",".xls",".csv",".txt",".md"];

export function canParseAcademicFile(name: string) {
  const lower = name.toLowerCase();
  return SUPPORTED.some(ext => lower.endsWith(ext));
}

function cleanText(text: string) {
  return text
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim()
    .slice(0, MAX_EXTRACTED_TEXT);
}

export async function parseAcademicFile(file: File) {
  const name = file.name.toLowerCase();
  if (!canParseAcademicFile(name)) {
    throw new Error("Supported in Phase 1: PDF, DOCX, XLS/XLSX, CSV, TXT, MD.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let text = "";

  if (name.endsWith(".pdf")) {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    try {
      const parsed = await parser.getText();
      text = parsed.text || "";
    } finally {
      await parser.destroy();
    }
  } else if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const parsed = await mammoth.extractRawText({ buffer });
    text = parsed.value || "";
  } else if (name.endsWith(".xlsx") || name.endsWith(".xls")) {
    const XLSX = await import("xlsx");
    const workbook = XLSX.read(buffer, { type: "buffer" });
    text = workbook.SheetNames.map((sheet: string) => {
      const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[sheet]);
      return `SHEET: ${sheet}\n${csv}`;
    }).join("\n\n");
  } else {
    text = buffer.toString("utf8");
  }

  const cleaned = cleanText(text);
  return {
    text: cleaned,
    chunks: chunkAcademicText(cleaned)
  };
}

export function chunkAcademicText(text: string) {
  if (!text.trim()) return [];

  const chunks: Array<{ text: string; locator: Record<string, unknown> }> = [];
  let start = 0;
  let index = 0;

  while (start < text.length) {
    let end = Math.min(start + CHUNK_SIZE, text.length);

    if (end < text.length) {
      const candidate = text.slice(start, end);
      const sentenceBoundary = Math.max(
        candidate.lastIndexOf(". "),
        candidate.lastIndexOf("? "),
        candidate.lastIndexOf("! "),
        candidate.lastIndexOf("\n")
      );
      if (sentenceBoundary > CHUNK_SIZE * 0.55) end = start + sentenceBoundary + 1;
    }

    const chunk = text.slice(start, end).trim();
    if (chunk) {
      chunks.push({
        text: chunk,
        locator: { kind: "extracted_text", chunk_index: index }
      });
      index += 1;
    }

    if (end >= text.length) break;
    start = Math.max(end - CHUNK_OVERLAP, start + 1);
  }

  return chunks;
}
