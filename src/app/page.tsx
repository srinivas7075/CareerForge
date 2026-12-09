"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RoadmapCanvas } from "@/components/roadmap/RoadmapCanvas";
import { ChatPanel } from "@/components/chat/ChatPanel";
import type { RoadmapData, RoadmapNode } from "@/types/roadmap";

const ACTIVE_KEY = "careerguide_active_roadmap";
const LIST_KEY = "careerguide_roadmap_list";

interface SavedRoadmapEntry {
  id: string;
  title: string;
}

function loadList(): SavedRoadmapEntry[] {
  try {
    return JSON.parse(localStorage.getItem(LIST_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveList(list: SavedRoadmapEntry[]) {
  localStorage.setItem(LIST_KEY, JSON.stringify(list));
}

function persistActive(id: string, data: RoadmapData) {
  localStorage.setItem(ACTIVE_KEY, JSON.stringify({ id, data }));
}

function clearActive() {
  localStorage.removeItem(ACTIVE_KEY);
}

export default function HomePage() {
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [roadmapDbId, setRoadmapDbId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [savedList, setSavedList] = useState<SavedRoadmapEntry[]>([]);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [promptInput, setPromptInput] = useState("");
  const switcherRef = useRef<HTMLDivElement>(null);

  // close switcher on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (switcherRef.current && !switcherRef.current.contains(e.target as HTMLElement)) {
        setShowSwitcher(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Reload last active roadmap + list on mount
  useEffect(() => {
    setSavedList(loadList());
    const saved = localStorage.getItem(ACTIVE_KEY);
    if (!saved) return;
    try {
      const { id, data } = JSON.parse(saved);
      if (data && data.nodes?.length) {
        setRoadmap(data);
        setRoadmapDbId(id);
      }
    } catch {
      clearActive();
    }
  }, []);

  const handleGenerate = useCallback(async (career: string) => {
    setIsGenerating(true);
    setChatOpen(false);
    try {
      const response = await fetch("/api/roadmap/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ career }),
      });
      if (!response.ok) throw new Error("Failed to generate roadmap");

      const data = await response.json();
      setRoadmap(data.roadmap);
      setRoadmapDbId(data._id);

      persistActive(data._id, data.roadmap);

      const list = loadList().filter((e) => e.id !== data._id);
      list.unshift({ id: data._id, title: data.roadmap.title });
      saveList(list);
      setSavedList(list);
    } catch (error) {
      console.error("Generation error:", error);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const handlePromptSubmit = useCallback(() => {
    const trimmed = promptInput.trim();
    if (!trimmed || isGenerating) return;
    setPromptInput("");
    handleGenerate(trimmed);
  }, [promptInput, isGenerating, handleGenerate]);

  const handleNewRoadmap = useCallback(() => {
    setRoadmap(null);
    setRoadmapDbId(null);
    setSelectedNode(null);
    setChatOpen(false);
    clearActive();
    setShowSwitcher(false);
  }, []);

  const handleSwitchRoadmap = useCallback(async (entry: SavedRoadmapEntry) => {
    setShowSwitcher(false);
    try {
      const res = await fetch(`/api/roadmap/${entry.id}`);
      if (!res.ok) throw new Error("Not found");
      const { roadmap: data } = await res.json();
      const roadmapData: RoadmapData = {
        roadmap_id: data.roadmapId || entry.id,
        title: data.title,
        description: data.description,
        nodes: data.nodes,
        edges: data.edges,
        metadata: data.metadata,
      };
      setRoadmap(roadmapData);
      setRoadmapDbId(entry.id);
      persistActive(entry.id, roadmapData);
      setSelectedNode(null);
    } catch {
      const list = loadList().filter((e) => e.id !== entry.id);
      saveList(list);
      setSavedList(list);
    }
  }, []);

  const handleDeleteRoadmap = useCallback(
    async (entry: SavedRoadmapEntry, e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        await fetch(`/api/roadmap/${entry.id}`, { method: "DELETE" });
      } catch { /* ignore */ }

      const list = loadList().filter((i) => i.id !== entry.id);
      saveList(list);
      setSavedList(list);

      if (roadmapDbId === entry.id) {
        handleNewRoadmap();
      }
    },
    [roadmapDbId, handleNewRoadmap]
  );

  const handleNodeClick = useCallback((node: RoadmapNode) => {
    setSelectedNode(node);
  }, []);

  const hasRoadmap = !!roadmap;

  return (
    <div className="relative h-[calc(100vh-56px)] mt-14 overflow-hidden">
      {/* Full-width graph board — always present */}
      <div className="absolute inset-0">
        <RoadmapCanvas roadmap={roadmap} onNodeClick={handleNodeClick} />
      </div>

      {/* ── Top bar: switcher + progress (when roadmap exists) ── */}
      <AnimatePresence>
        {hasRoadmap && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-4 right-4 z-10 flex items-center gap-3"
          >
            {/* Roadmap switcher */}
            <div className="relative" ref={switcherRef}>
              <button
                onClick={() => setShowSwitcher((s) => !s)}
                className="flex items-center gap-2 rounded-lg bg-bg-surface/90 backdrop-blur border border-border-default px-3 py-2 text-xs text-text-primary hover:border-accent transition-colors"
              >
                <span className="text-accent">◆</span>
                <span className="max-w-[160px] truncate">{roadmap.title}</span>
                <span className="text-text-muted">▾</span>
              </button>

              <AnimatePresence>
                {showSwitcher && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute top-full left-0 mt-1 w-72 max-h-80 overflow-y-auto rounded-lg bg-bg-surface border border-border-default shadow-lg"
                  >
                    <button
                      onClick={handleNewRoadmap}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-accent hover:bg-bg-elevated transition-colors border-b border-border-default"
                    >
                      <span>+</span>
                      <span>New Roadmap</span>
                    </button>
                    {savedList.length === 0 && (
                      <div className="px-3 py-2.5 text-xs text-text-muted">No saved roadmaps</div>
                    )}
                    {savedList.map((entry) => (
                      <button
                        key={entry.id}
                        onClick={() => handleSwitchRoadmap(entry)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 text-xs hover:bg-bg-elevated transition-colors ${
                          entry.id === roadmapDbId ? "text-accent" : "text-text-secondary"
                        }`}
                      >
                        <span className="truncate mr-2">{entry.title}</span>
                        <span
                          onClick={(e) => handleDeleteRoadmap(entry, e)}
                          className="text-text-muted hover:text-red-400 shrink-0 px-1"
                        >
                          ×
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Progress */}
            <div className="flex-1 flex items-center gap-3 rounded-lg bg-bg-surface/90 backdrop-blur border border-border-default px-4 py-2">
              <span className="text-xs text-text-muted">Progress</span>
              <div className="flex-1 h-1.5 rounded-full bg-bg-elevated overflow-hidden">
                <motion.div
                  className="h-full bg-accent-success rounded-full"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${
                      (roadmap.nodes.filter((n) => n.status === "completed").length /
                        roadmap.nodes.length) *
                      100
                    }%`,
                  }}
                />
              </div>
              <span className="text-xs text-text-muted">
                {roadmap.nodes.filter((n) => n.status === "completed").length}/
                {roadmap.nodes.length}
              </span>
            </div>

            {/* Chat toggle */}
            <button
              onClick={() => setChatOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg bg-bg-surface/90 backdrop-blur border border-border-default px-3 py-2 text-xs text-text-secondary hover:border-accent hover:text-accent transition-colors"
            >
              <span>💬</span>
              <span className="hidden sm:inline">Chat</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Generating overlay with animated nodes ── */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-bg-primary/85 backdrop-blur-sm"
          >
            {/* Animated skeleton graph */}
            <div className="relative w-80 h-52 mb-8">
              {/* Pulsing "nodes" */}
              {[
                { x: "10%", y: "15%", delay: 0 },
                { x: "45%", y: "5%", delay: 0.2 },
                { x: "78%", y: "18%", delay: 0.4 },
                { x: "25%", y: "50%", delay: 0.6 },
                { x: "60%", y: "45%", delay: 0.3 },
                { x: "15%", y: "82%", delay: 0.8 },
                { x: "50%", y: "78%", delay: 0.5 },
                { x: "80%", y: "70%", delay: 0.7 },
              ].map((n, i) => (
                <motion.div
                  key={i}
                  className="absolute w-16 h-8 rounded-md bg-bg-elevated border border-border-default"
                  style={{ left: n.x, top: n.y }}
                  animate={{ opacity: [0.3, 0.7, 0.3] }}
                  transition={{ duration: 1.8, delay: n.delay, repeat: Infinity, ease: "easeInOut" }}
                />
              ))}
              {/* Pulsing "edges" */}
              <svg className="absolute inset-0 w-full h-full" style={{ overflow: "visible" }}>
                {[
                  { x1: "18%", y1: "19%", x2: "50%", y2: "9%", delay: 0.1 },
                  { x1: "53%", y1: "9%", x2: "84%", y2: "22%", delay: 0.3 },
                  { x1: "18%", y1: "23%", x2: "30%", y2: "52%", delay: 0.5 },
                  { x1: "50%", y1: "13%", x2: "65%", y2: "47%", delay: 0.4 },
                  { x1: "30%", y1: "56%", x2: "55%", y2: "80%", delay: 0.7 },
                  { x1: "65%", y1: "51%", x2: "55%", y2: "80%", delay: 0.6 },
                  { x1: "65%", y1: "51%", x2: "86%", y2: "74%", delay: 0.8 },
                ].map((e, i) => (
                  <motion.line
                    key={i}
                    x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
                    stroke="#3a3a3a"
                    strokeWidth={1.5}
                    animate={{ opacity: [0.15, 0.45, 0.15] }}
                    transition={{ duration: 2, delay: e.delay, repeat: Infinity, ease: "easeInOut" }}
                  />
                ))}
              </svg>
            </div>

            <div className="mb-3 h-8 w-8 animate-spin rounded-full border-2 border-border-default border-t-accent" />
            <p className="text-sm text-text-secondary">Researching career path...</p>
            <p className="text-xs text-text-muted mt-1">
              Searching multiple sources to build your personalized roadmap
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Centered floating prompt bar (no roadmap, not generating) ── */}
      <AnimatePresence>
        {!hasRoadmap && !isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-xl px-6">
              <div className="text-center mb-6">
                <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-text-primary mb-2">
                  What career are you exploring?
                </h1>
                <p className="text-sm text-text-muted">
                  Enter a career path and we&apos;ll research it across the web to build your roadmap
                </p>
              </div>

              {/* Prompt input */}
              <div className="flex items-center gap-2 rounded-xl border border-border-default bg-bg-surface/95 backdrop-blur-md shadow-lg px-4 py-3">
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handlePromptSubmit();
                  }}
                  placeholder="e.g. AI Engineer, Product Manager, Data Scientist..."
                  className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
                />
                <button
                  onClick={handlePromptSubmit}
                  disabled={!promptInput.trim() || isGenerating}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-bg-primary transition hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span className="text-sm">→</span>
                </button>
              </div>

              {/* Suggestion chips */}
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {["AI Engineer", "Full Stack Developer", "Data Scientist", "Product Manager", "DevOps Engineer"].map(
                  (s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setPromptInput(s);
                        handleGenerate(s);
                      }}
                      className="rounded-full border border-border-default bg-bg-surface/80 backdrop-blur px-3 py-1.5 text-xs text-text-secondary hover:border-accent hover:text-accent transition-colors"
                    >
                      {s}
                    </button>
                  )
                )}
              </div>

              {/* Previous roadmaps */}
              {savedList.length > 0 && (
                <div className="mt-6 pt-4 border-t border-border-default/50">
                  <p className="text-xs text-text-muted mb-2 text-center">Your previous roadmaps</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {savedList.map((entry) => (
                      <button
                        key={entry.id}
                        onClick={() => handleSwitchRoadmap(entry)}
                        className="flex items-center gap-2 rounded-lg border border-border-default bg-bg-elevated/80 px-3 py-2 text-xs text-text-secondary hover:border-accent hover:text-accent transition-colors"
                      >
                        <span className="text-accent text-[10px]">◆</span>
                        <span className="max-w-[120px] truncate">{entry.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bottom-right chat popup (when roadmap exists) ── */}
      <AnimatePresence>
        {hasRoadmap && chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="absolute bottom-4 right-4 z-30 w-[380px] h-[500px] rounded-xl border border-border-default bg-bg-surface shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Chat header with close */}
            <div className="flex items-center justify-between border-b border-border-default px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-accent text-sm">◆</span>
                <h3 className="text-xs font-medium text-text-primary">Career Forge AI</h3>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="text-text-muted hover:text-text-primary text-sm transition-colors"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <ChatPanel
                roadmapId={roadmapDbId || undefined}
                onRoadmapGenerate={handleGenerate}
                isGenerating={isGenerating}
                compact
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Node Detail Slide-out ── */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="fixed right-0 top-14 bottom-0 w-[350px] z-30 border-l border-border-default bg-bg-surface overflow-y-auto"
          >
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs text-accent uppercase tracking-wide">
                    {selectedNode.type}
                  </span>
                  <h2 className="text-lg font-semibold text-text-primary mt-1">
                    {selectedNode.title}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="text-text-muted hover:text-text-primary text-lg"
                >
                  ×
                </button>
              </div>

              <p className="mt-3 text-sm text-text-secondary leading-relaxed">
                {selectedNode.description}
              </p>

              <div className="mt-4 flex gap-2">
                <span className="rounded-full bg-bg-elevated px-2.5 py-1 text-xs text-text-muted">
                  {selectedNode.level}
                </span>
                <span className="rounded-full bg-bg-elevated px-2.5 py-1 text-xs text-text-muted">
                  ⏱ {selectedNode.estimated_time}
                </span>
              </div>

              {selectedNode.resources.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-2">
                    Resources
                  </h3>
                  <div className="space-y-2">
                    {selectedNode.resources.map((r, i) => (
                      <a
                        key={i}
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-lg border border-border-default bg-bg-elevated p-2.5 text-sm text-text-secondary hover:border-accent hover:text-accent transition-colors"
                      >
                        <span>↗</span>
                        <span className="line-clamp-1">{r.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {selectedNode.metadata && (
                <div className="mt-5">
                  <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-2">
                    Metadata
                  </h3>
                  <div className="space-y-1.5 text-sm">
                    {selectedNode.metadata.market_demand_score != null && (
                      <div className="flex justify-between text-text-muted">
                        <span>Market Demand</span>
                        <span className="text-accent">
                          {Math.round(selectedNode.metadata.market_demand_score * 100)}%
                        </span>
                      </div>
                    )}
                    {selectedNode.metadata.salary_impact && (
                      <div className="flex justify-between text-text-muted">
                        <span>Salary Impact</span>
                        <span>{selectedNode.metadata.salary_impact}</span>
                      </div>
                    )}
                    {selectedNode.metadata.tags && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {selectedNode.metadata.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-bg-primary px-2 py-0.5 text-[10px] text-text-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
