import ResearchWorkspace from "@/components/ResearchWorkspace";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ResearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawProject = params.project;
  const projectId = typeof rawProject === "string" ? rawProject : null;

  return <ResearchWorkspace initialProjectId={projectId} />;
}
