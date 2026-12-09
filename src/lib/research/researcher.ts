import { tavilySearch, type SearchResult } from "./tavily";
import { duckDuckGoSearch } from "./duckduckgo";

export interface ResearchContext {
  career: string;
  results: SearchResult[];
  sources: string[];
  contextDocument: string;
}

const SEARCH_QUERIES = [
  "{career} career roadmap 2026",
  "{career} required skills and technologies",
  "{career} learning path beginner to expert",
  "{career} important certifications",
  "{career} average salary and job market demand",
  "{career} portfolio projects to build",
  "{career} day in the life responsibilities",
];

async function search(query: string, maxResults: number): Promise<SearchResult[]> {
  // Try Tavily first, fall back to DuckDuckGo
  if (process.env.TAVILY_API_KEY) {
    try {
      return await tavilySearch(query, maxResults);
    } catch (error) {
      console.warn("Tavily search failed, falling back to DuckDuckGo:", error);
    }
  }

  return duckDuckGoSearch(query, maxResults);
}

export async function conductResearch(career: string): Promise<ResearchContext> {
  const queries = SEARCH_QUERIES.map((q) => q.replace("{career}", career));

  // Fire all queries in parallel
  const allResults = await Promise.allSettled(
    queries.map((q) => search(q, 6))
  );

  // Aggregate and deduplicate
  const resultsMap = new Map<string, SearchResult>();

  allResults.forEach((result) => {
    if (result.status === "fulfilled") {
      result.value.forEach((r) => {
        if (!resultsMap.has(r.url)) {
          resultsMap.set(r.url, r);
        }
      });
    }
  });

  const results = Array.from(resultsMap.values()).sort(
    (a, b) => b.score - a.score
  );

  const sources = results.map((r) => r.url).filter(Boolean);

  return {
    career,
    results,
    sources,
    contextDocument: buildContextDocument(career, results),
  };
}

function buildContextDocument(
  career: string,
  results: SearchResult[]
): string {
  const sections: string[] = [
    `=== RESEARCH CONTEXT FOR: ${career.toUpperCase()} ===`,
    "",
  ];

  // Group by relevance
  const topResults = results.slice(0, 20);

  if (topResults.length === 0) {
    sections.push(
      "No research results available. Generate based on general knowledge."
    );
    return sections.join("\n");
  }

  sections.push("## KEY FINDINGS FROM WEB RESEARCH:");
  sections.push("");

  topResults.forEach((r, i) => {
    sections.push(`### Source ${i + 1}: ${r.title}`);
    sections.push(r.content);
    sections.push("");
  });

  // Extract commonly mentioned skills
  const allText = topResults.map((r) => r.content).join(" ").toLowerCase();
  const commonSkills = extractMentionedSkills(allText);

  if (commonSkills.length > 0) {
    sections.push("## COMMONLY MENTIONED SKILLS:");
    sections.push(commonSkills.join(", "));
    sections.push("");
  }

  sections.push("## SOURCES:");
  topResults.forEach((r) => {
    if (r.url) sections.push(`- ${r.url}`);
  });

  return sections.join("\n");
}

function extractMentionedSkills(text: string): string[] {
  const skillKeywords = [
    "python", "javascript", "typescript", "java", "c++", "rust", "go",
    "react", "node.js", "django", "flask", "spring",
    "sql", "nosql", "mongodb", "postgresql", "redis",
    "docker", "kubernetes", "aws", "azure", "gcp",
    "machine learning", "deep learning", "nlp", "computer vision",
    "tensorflow", "pytorch", "scikit-learn",
    "git", "linux", "ci/cd", "devops",
    "data structures", "algorithms", "system design",
    "statistics", "linear algebra", "calculus",
    "html", "css", "rest api", "graphql",
    "agile", "scrum", "project management",
  ];

  return skillKeywords.filter((skill) => text.includes(skill));
}
