import type { PaperResult } from "./types";

function abstractFromIndex(index?: Record<string, number[]> | null): string | undefined {
  if (!index) return undefined;
  const words: Array<[number,string]> = [];
  for (const [word, positions] of Object.entries(index)) positions.forEach(pos=>words.push([pos, word]));
  return words.sort((a,b)=>a[0]-b[0]).map(([,w])=>w).join(" ");
}

export async function searchOpenAlex(query: string, perPage = 8): Promise<PaperResult[]> {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("search", query);
  url.searchParams.set("per-page", String(perPage));
  url.searchParams.set("select", "id,title,publication_year,doi,primary_location,authorships,cited_by_count,open_access,abstract_inverted_index");
  if (process.env.OPENALEX_API_KEY) url.searchParams.set("api_key", process.env.OPENALEX_API_KEY);

  const res = await fetch(url, {
    headers: { "User-Agent": "AnkademiaAI/0.1 (academic research prototype)" },
    next: { revalidate: 300 }
  });
  if (!res.ok) throw new Error(`OpenAlex returned ${res.status}`);
  const data = await res.json();

  return (data.results || []).map((w: any) => ({
    id: w.id,
    title: w.title,
    authors: (w.authorships || []).slice(0,6).map((a:any)=>a.author?.display_name).filter(Boolean),
    year: w.publication_year,
    doi: w.doi?.replace("https://doi.org/", ""),
    url: w.primary_location?.landing_page_url || w.doi || w.id,
    journal: w.primary_location?.source?.display_name,
    citedBy: w.cited_by_count || 0,
    openAccess: Boolean(w.open_access?.is_oa),
    abstract: abstractFromIndex(w.abstract_inverted_index)
  }));
}
