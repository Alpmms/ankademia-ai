import type { AcademicSource, EvidencePassage } from "./types";

const STOPWORDS = new Set([
  "the","a","an","and","or","of","to","in","on","for","with","by","from","as","at","is","are","was","were","be","been","being",
  "which","what","who","how","when","where","does","do","did","used","use","using","study","studies","paper","papers"
]);

function tokens(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\-\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function splitPassages(text: string, max = 900) {
  const paras = text.split(/\n{2,}|(?<=[.!?])\s+(?=[A-Z0-9])/).map(s=>s.trim()).filter(Boolean);
  const out: string[] = [];
  let current = "";
  for (const p of paras) {
    if ((current + " " + p).length > max && current) {
      out.push(current.trim());
      current = p;
    } else current += `${current ? " " : ""}${p}`;
  }
  if (current) out.push(current.trim());
  return out;
}

export function retrieveEvidence(question: string, sources: AcademicSource[], limit = 6): EvidencePassage[] {
  const q = tokens(question);
  if (!q.length) return [];
  const scored: EvidencePassage[] = [];

  for (const source of sources) {
    const text = source.text || source.abstract || "";
    if (!text.trim()) continue;
    splitPassages(text).forEach((passage, idx) => {
      const pTokens = tokens(passage);
      const counts = new Map<string, number>();
      pTokens.forEach(t=>counts.set(t,(counts.get(t)||0)+1));
      let overlap = 0;
      q.forEach(t=>overlap += Math.min(counts.get(t)||0, 3));
      const exactBoost = q.some(t=>passage.toLowerCase().includes(t)) ? 0.5 : 0;
      const score = overlap / Math.sqrt(Math.max(pTokens.length, 12)) + exactBoost;
      if (score > 0.1) scored.push({
        sourceId: source.id,
        sourceName: source.name || source.title || "Source",
        passage,
        score,
        locator: source.kind === "uploaded" ? `Extracted passage ${idx + 1}` : "Abstract / metadata",
        doi: source.doi,
        url: source.url
      });
    });
  }

  return scored.sort((a,b)=>b.score-a.score).slice(0, limit);
}

export function buildExtractiveAnswer(question: string, evidence: EvidencePassage[]) {
  if (!evidence.length) {
    return "I could not find enough supporting text in the current project sources. Add more sources or broaden the question; Ankademia should flag missing evidence rather than invent an answer.";
  }
  const lead = `I found ${evidence.length} source passages that are most relevant to your question.`;
  const bullets = evidence.slice(0,4).map((e, i) => `(${i+1}) ${e.passage.slice(0, 340)}${e.passage.length > 340 ? "…" : ""}`);
  return `${lead}\n\n${bullets.join("\n\n")}`;
}
