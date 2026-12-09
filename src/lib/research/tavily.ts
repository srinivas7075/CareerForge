import { tavily } from "@tavily/core";

let tavilyClient: ReturnType<typeof tavily> | null = null;

function getClient() {
  if (tavilyClient) return tavilyClient;

  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) throw new Error("TAVILY_API_KEY must be set");

  tavilyClient = tavily({ apiKey });
  return tavilyClient;
}

export interface SearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

export async function tavilySearch(
  query: string,
  maxResults: number = 8
): Promise<SearchResult[]> {
  const client = getClient();

  const response = await client.search(query, {
    maxResults,
    searchDepth: "advanced",
    includeAnswer: true,
  });

  return (response.results || []).map((r) => ({
    title: r.title || "",
    url: r.url || "",
    content: r.content || "",
    score: r.score || 0,
  }));
}
