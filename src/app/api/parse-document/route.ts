import { NextRequest, NextResponse } from "next/server";
import { parseAcademicFile } from "@/lib/document-parser";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file supplied" }, { status: 400 });
  if (file.size > 500 * 1024 * 1024) return NextResponse.json({ error: "Prototype limit is 500 MB per file" }, { status: 413 });

  try {
    const parsed = await parseAcademicFile(file);
    return NextResponse.json({
      name: file.name,
      size: file.size,
      text: parsed.text,
      chunks: parsed.chunks.length
    });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Could not parse document"
    }, { status: 415 });
  }
}
