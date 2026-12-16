export type AcademicSource = {
  id: string;
  name: string;
  kind: "uploaded" | "paper";
  text?: string;
  title?: string;
  authors?: string[];
  year?: number;
  doi?: string;
  url?: string;
  journal?: string;
  abstract?: string;
  parseStatus?: string;
  persistent?: boolean;
  retracted?: boolean;
  pulled?: boolean;
};

export type EvidencePassage = {
  sourceId: string;
  sourceName: string;
  passage: string;
  score: number;
  locator?: string;
  doi?: string;
  url?: string;
};

export type ResearchAnswer = {
  answer: string;
  evidence: EvidencePassage[];
  mode: "extractive" | "model";
};

export type PullNotice = {
  id?: string;
  title?: string;
  type?: "retraction" | "withdrawal" | "removal" | string;
};

export type PaperResult = {
  id: string;
  title: string;
  authors: string[];
  year?: number;
  doi?: string;
  url?: string;
  journal?: string;
  citedBy?: number;
  openAccess?: boolean;
  abstract?: string;
  retracted?: boolean;
  pulled?: boolean;
  pullNotices?: PullNotice[];
};
