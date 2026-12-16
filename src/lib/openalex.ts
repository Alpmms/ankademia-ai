import type { PaperResult } from "./types";

const WORK_SELECT =
  "id,title,publication_year,doi,primary_location,authorships,cited_by_count,open_access,abstract_inverted_index,is_retracted,is_pulled,pull_notice_works";

function abstractFromIndex(index?: Record<string, number[]> | null): string | undefined {
  if (!index) return undefined;
  const words: Array<[number,string]> = [];
  for (const [word, positions] of Object.entries(index)) {
    positions.forEach(pos => words.push([pos, word]));
  }
  return words.sort((a,b)=>a[0]-b[0]).map(([,word])=>word).join(" ");
}

function mapWork(work: any): PaperResult {
  return {
    id: work.id,
    title: work.title,
    authors: (work.authorships || [])
      .slice(0,6)
      .map((authorship:any)=>authorship.author?.display_name)
      .filter(Boolean),
    year: work.publication_year,
    doi: work.doi?.replace("https://doi.org/", ""),
    url: work.primary_location?.landing_page_url || work.doi || work.id,
    journal: work.primary_location?.source?.display_name,
    citedBy: work.cited_by_count || 0,
    openAccess: Boolean(work.open_access?.is_oa),
    abstract: abstractFromIndex(work.abstract_inverted_index),
    retracted: Boolean(work.is_retracted),
    pulled: Boolean(work.is_pulled),
    pullNotices: Array.isArray(work.pull_notice_works)
      ? work.pull_notice_works.map((notice:any) => ({
          id: notice.id,
          title: notice.display_name,
          type: notice.link_type
        }))
      : []
  };
}

function applyOpenAlexKey(url: URL) {
  if (process.env.OPENALEX_API_KEY) {
    url.searchParams.set("api_key", process.env.OPENALEX_API_KEY);
  }
}

export function normalizeDoi(value: string) {
  return value
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .replace(/^doi:\s*/i, "")
    .trim()
    .toLowerCase();
}

export async function searchOpenAlex(query: string, perPage = 8): Promise<PaperResult[]> {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("search", query);
  url.searchParams.set("per-page", String(perPage));

  // Pulled works are excluded from OpenAlex search by default. Ankademia includes
  // them deliberately so a known retraction/withdrawal can be surfaced as a warning
  // instead of silently disappearing from literature verification workflows.
  url.searchParams.set("include_pulled", "true");
  url.searchParams.set("select", WORK_SELECT);
  applyOpenAlexKey(url);

  const res = await fetch(url, {
    headers: { "User-Agent": "AnkademiaAI/0.2 (academic research prototype)" },
    next: { revalidate: 300 }
  });

  if (!res.ok) throw new Error(`OpenAlex returned ${res.status}`);
  const data = await res.json();
  return (data.results || []).map(mapWork);
}

export async function lookupOpenAlexByDoi(input: string): Promise<PaperResult | null> {
  const doi = normalizeDoi(input);
  if (!doi || !doi.includes("/")) return null;

  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("filter", `doi:${doi}`);
  url.searchParams.set("per-page", "1");
  url.searchParams.set("include_pulled", "true");
  url.searchParams.set("select", WORK_SELECT);
  applyOpenAlexKey(url);

  const res = await fetch(url, {
    headers: { "User-Agent": "AnkademiaAI/0.2 (academic research prototype)" },
    cache: "no-store"
  });

  if (!res.ok) throw new Error(`OpenAlex DOI lookup returned ${res.status}`);
  const data = await res.json();
  const work = data.results?.[0];
  return work ? mapWork(work) : null;
}
