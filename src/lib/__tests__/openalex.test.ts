import { describe, expect, it } from "vitest";
import { normalizeDoi } from "../openalex";

describe("normalizeDoi", () => {
  it("normalizes DOI URLs and prefixes", () => {
    expect(normalizeDoi("https://doi.org/10.1234/ABC.Def")).toBe("10.1234/abc.def");
    expect(normalizeDoi("http://dx.doi.org/10.5555/Test")).toBe("10.5555/test");
    expect(normalizeDoi("DOI: 10.1000/XYZ")).toBe("10.1000/xyz");
  });

  it("preserves a bare normalized DOI", () => {
    expect(normalizeDoi("10.1016/j.example.2026.01.001")).toBe("10.1016/j.example.2026.01.001");
  });
});
