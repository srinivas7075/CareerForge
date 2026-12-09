import axios, { type AxiosInstance } from "axios";

export interface MemoriMessage {
  role: "user" | "assistant" | "system";
  content: string;
  metadata?: Record<string, string>;
}

export interface MemoriSearchResult {
  content: string;
  score: number;
  metadata?: Record<string, string>;
}

let memoriClient: AxiosInstance | null = null;

function getClient(): AxiosInstance {
  if (memoriClient) return memoriClient;

  const apiKey = process.env.MEMORI_API_KEY;
  if (!apiKey) {
    throw new Error("MEMORI_API_KEY must be set in environment variables");
  }

  memoriClient = axios.create({
    baseURL: "https://api.memori.ai/v1",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    timeout: 15000,
  });

  return memoriClient;
}

/**
 * Get process_id for a specific career path.
 * Each career gets its own isolated memory.
 */
function getProcessId(career: string, userId: string): string {
  return `career_${career.toLowerCase().replace(/\s+/g, "_")}_${userId}`;
}

/**
 * Add messages to career-specific memory.
 */
export async function addToMemory(
  career: string,
  userId: string,
  messages: MemoriMessage[]
): Promise<void> {
  const client = getClient();
  const processId = getProcessId(career, userId);

  try {
    await client.post("/memory/add", {
      process_id: processId,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
        metadata: m.metadata,
      })),
    });
  } catch (error) {
    console.warn("Failed to add to Memori:", error);
  }
}

/**
 * Search career-specific memory for relevant context.
 */
export async function searchMemory(
  career: string,
  userId: string,
  query: string,
  limit: number = 5
): Promise<MemoriSearchResult[]> {
  const client = getClient();
  const processId = getProcessId(career, userId);

  try {
    const { data } = await client.post("/memory/search", {
      process_id: processId,
      query,
      limit,
    });

    return data.results || [];
  } catch (error) {
    console.warn("Failed to search Memori:", error);
    return [];
  }
}

/**
 * Get a summary of the career memory.
 */
export async function getMemorySummary(
  career: string,
  userId: string
): Promise<string> {
  const client = getClient();
  const processId = getProcessId(career, userId);

  try {
    const { data } = await client.get(`/memory/summary?process_id=${processId}`);
    return data.summary || "";
  } catch {
    return "";
  }
}

/**
 * Delete all memory for a specific career path.
 */
export async function clearCareerMemory(
  career: string,
  userId: string
): Promise<void> {
  const client = getClient();
  const processId = getProcessId(career, userId);

  try {
    await client.delete(`/memory?process_id=${processId}`);
  } catch (error) {
    console.warn("Failed to clear Memori:", error);
  }
}
