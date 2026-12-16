import { describe, expect, it } from "vitest";
import { chunkAcademicText } from "../document-parser";

describe("chunkAcademicText", () => {
  it("keeps short academic text in one chunk", () => {
    const chunks = chunkAcademicText("A short research paragraph describing grouped validation.");
    expect(chunks).toHaveLength(1);
    expect(chunks[0].locator.chunk_index).toBe(0);
  });

  it("splits long text into ordered overlapping chunks", () => {
    const text = Array.from(
      { length: 180 },
      (_, index) => `Sentence ${index} describes model validation, data leakage, and evidence quality.`
    ).join(" ");

    const chunks = chunkAcademicText(text);
    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks.every((chunk, index) => chunk.locator.chunk_index === index)).toBe(true);
    expect(chunks.every(chunk => chunk.text.length > 0)).toBe(true);
  });
});
