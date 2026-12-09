import axios from "axios";
import * as cheerio from "cheerio";
import type { SearchResult } from "./tavily";

/**
 * DuckDuckGo HTML search as a fallback when Tavily is not configured.
 * Parses the HTML lite version for results.
 */
export async function duckDuckGoSearch(
  query: string,
  maxResults: number = 8
): Promise<SearchResult[]> {
  try {
    const response = await axios.get("https://html.duckduckgo.com/html/", {
      params: { q: query },
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);
    const results: SearchResult[] = [];

    $(".result").each((i, el) => {
      if (i >= maxResults) return false;

      const titleEl = $(el).find(".result__title a");
      const snippetEl = $(el).find(".result__snippet");

      const title = titleEl.text().trim();
      const url = titleEl.attr("href") || "";
      const content = snippetEl.text().trim();

      if (title && content) {
        results.push({ title, url, content, score: 1 - i * 0.1 });
      }
    });

    return results;
  } catch (error) {
    console.error("DuckDuckGo search failed:", error);
    return [];
  }
}
