import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function safeText(text: string) {
  return text.replace(/\u0000/g, "").trim().slice(0, 1_500_000);
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file supplied" }, { status: 400 });
  if (file.size > 500 * 1024 * 1024) return NextResponse.json({ error: "Prototype limit is 500 MB per file" }, { status: 413 });

  const name = file.name.toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    let text = "";
    if (name.endsWith(".pdf")) {
      const mod: any = await import("pdf-parse");
      const parse = mod.default || mod;
      const parsed = await parse(buffer);
      text = parsed.text || "";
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
    } else if (name.endsWith(".csv") || name.endsWith(".txt") || name.endsWith(".md")) {
      text = buffer.toString("utf8");
    } else {
      return NextResponse.json({ error: "Supported in this prototype: PDF, DOCX, XLS/XLSX, CSV, TXT, MD" }, { status: 415 });
    }

    return NextResponse.json({ name: file.name, size: file.size, text: safeText(text) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not parse document" }, { status: 500 });
  }
}
