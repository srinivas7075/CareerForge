import OpenAI from "openai";

let clientInstance: OpenAI | null = null;

export function getAIClient(): OpenAI {
  if (clientInstance) return clientInstance;

  const baseURL = (process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1").trim();
  const apiKey = process.env.GROQ_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("GROQ_API_KEY must be set in environment variables");
  }

  clientInstance = new OpenAI({
    baseURL,
    apiKey,
  });

  // Ollama alternative (OpenAI-compatible):
  // const baseURL = process.env.OLLAMA_CLOUD_URL;
  // const apiKey = process.env.OLLAMA_API_KEY;
  // if (!baseURL || !apiKey) throw new Error("OLLAMA_CLOUD_URL and OLLAMA_API_KEY must be set");

  return clientInstance;
}

export function getModelName(): string {
  return (process.env.GROQ_MODEL || "openai/gpt-oss-20b").trim();
}

export async function chatCompletion(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  options: { stream?: boolean; temperature?: number; max_tokens?: number } = {}
) {
  const client = getAIClient();
  const model = getModelName();

  return client.chat.completions.create({
    model,
    messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.max_tokens ?? 4096,
    stream: options.stream ?? false,
  });
}

export async function chatCompletionStream(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  options: { temperature?: number; max_tokens?: number } = {}
) {
  const client = getAIClient();
  const model = getModelName();

  return client.chat.completions.create({
    model,
    messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.max_tokens ?? 8192,
    stream: true,
  });
}
