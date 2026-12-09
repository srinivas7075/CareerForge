import { addToMemory, searchMemory, getMemorySummary, type MemoriMessage } from "./memori-client";

/**
 * Build enhanced context for the chat by incorporating career memory.
 * Called before each chat completion to inject relevant past context.
 */
export async function getCareerContext(
  career: string,
  userId: string,
  currentQuery: string
): Promise<string> {
  if (!process.env.MEMORI_API_KEY) {
    return "";
  }

  try {
    const [searchResults, summary] = await Promise.all([
      searchMemory(career, userId, currentQuery, 5),
      getMemorySummary(career, userId),
    ]);

    const parts: string[] = [];

    if (summary) {
      parts.push(`## Previous Context Summary:\n${summary}`);
    }

    if (searchResults.length > 0) {
      parts.push("## Relevant Past Interactions:");
      searchResults.forEach((r, i) => {
        parts.push(`${i + 1}. ${r.content}`);
      });
    }

    return parts.length > 0 ? parts.join("\n\n") : "";
  } catch {
    return "";
  }
}

/**
 * Store chat interaction in career memory.
 * Called after each successful chat exchange.
 */
export async function storeInteraction(
  career: string,
  userId: string,
  userMessage: string,
  assistantMessage: string
): Promise<void> {
  if (!process.env.MEMORI_API_KEY) return;

  const messages: MemoriMessage[] = [
    {
      role: "user",
      content: userMessage,
      metadata: { career, timestamp: new Date().toISOString() },
    },
    {
      role: "assistant",
      content: assistantMessage,
      metadata: { career, timestamp: new Date().toISOString() },
    },
  ];

  await addToMemory(career, userId, messages);
}

/**
 * Store roadmap generation event in career memory.
 */
export async function storeRoadmapEvent(
  career: string,
  userId: string,
  nodeCount: number,
  skills: string[]
): Promise<void> {
  if (!process.env.MEMORI_API_KEY) return;

  await addToMemory(career, userId, [
    {
      role: "system",
      content: `Generated a roadmap for ${career} with ${nodeCount} nodes. Key skills: ${skills.join(", ")}`,
      metadata: { career, event: "roadmap_generated", timestamp: new Date().toISOString() },
    },
  ]);
}
