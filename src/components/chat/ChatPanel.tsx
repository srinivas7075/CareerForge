"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { LoadingDots } from "@/components/ui/LoadingStates";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatPanelProps {
  roadmapId?: string;
  onRoadmapGenerate?: (career: string) => void;
  isGenerating?: boolean;
  className?: string;
  compact?: boolean;
}

export function ChatPanel({
  roadmapId,
  onRoadmapGenerate,
  isGenerating,
  className = "",
  compact = false,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (content: string) => {
    // If no roadmap exists, treat first message as career generation request
    if (!roadmapId && onRoadmapGenerate) {
      onRoadmapGenerate(content);
      setMessages((prev) => [...prev, { role: "user", content }]);
      return;
    }

    const userMessage: Message = { role: "user", content };
    setMessages((prev) => [...prev, userMessage]);
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, roadmapId }),
      });

      if (!response.ok) throw new Error("Chat failed");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let assistantContent = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === "[DONE]") break;

          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              assistantContent += parsed.content;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: "assistant",
                  content: assistantContent,
                };
                return updated;
              });
            }
          } catch {
            // Skip malformed chunks
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className={`flex flex-col h-full ${compact ? "" : "bg-bg-surface border-l border-border-default"} ${className}`}>
      {/* Header — hidden in compact mode */}
      {!compact && (
        <div className="flex items-center gap-2 border-b border-border-default px-4 py-3">
          <span className="text-accent text-sm">◆</span>
          <h3 className="text-sm font-medium text-text-primary">Career Forge AI</h3>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-sm text-text-muted mb-2">
              {roadmapId
                ? "Ask questions about your roadmap or request changes."
                : "What career path are you exploring today?"}
            </p>
            {!roadmapId && (
              <div className="flex flex-wrap gap-2 mt-3">
                {["AI Engineer", "Full Stack Developer", "Data Scientist", "Product Manager"].map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => handleSend(suggestion)}
                      className="rounded-full border border-border-default bg-bg-elevated px-3 py-1.5 text-xs text-text-secondary hover:border-accent hover:text-accent transition-colors"
                    >
                      {suggestion}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChatMessage role={msg.role} content={msg.content} />
            </motion.div>
          ))}
        </AnimatePresence>

        {(isStreaming || isGenerating) && (
          <div className="flex items-center gap-2 text-text-muted text-xs">
            <LoadingDots />
            <span>{isGenerating ? "Researching & generating..." : "Thinking..."}</span>
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isStreaming || isGenerating} />
    </div>
  );
}
