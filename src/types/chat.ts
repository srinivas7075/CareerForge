import { EditAction } from "./roadmap";

export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  role: MessageRole;
  content: string;
  timestamp: string;
  action?: EditAction;
}

export interface ChatHistory {
  userId: string;
  roadmapId: string;
  messages: ChatMessage[];
}
