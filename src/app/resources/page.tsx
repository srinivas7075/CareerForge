"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LoadingSkeleton, LoadingSpinner } from "@/components/ui/LoadingStates";
import type { ResourceCategories } from "@/types/resources";

const STORAGE_KEY = "careerguide_active_roadmap";

const CATEGORY_LABELS: Record<keyof ResourceCategories, { label: string; icon: string }> = {
  youtube_playlists: { label: "YouTube", icon: "▶" },
  research_papers: { label: "Papers", icon: "📄" },
  books: { label: "Books", icon: "📚" },
  courses: { label: "Courses", icon: "🎓" },
  communities: { label: "Communities", icon: "👥" },
  tools: { label: "Tools", icon: "🔧" },
  podcasts: { label: "Podcasts", icon: "🎙" },
  newsletters: { label: "Newsletters", icon: "📬" },
};

export default function ResourcesPage() {
  const [resources, setResources] = useState<ResourceCategories | null>(null);
  const [activeCategory, setActiveCategory] = useState<keyof ResourceCategories>("youtube_playlists");
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [career, setCareer] = useState<string>("");
  const [roadmapId, setRoadmapId] = useState<string>("");
  const [ready, setReady] = useState(false);

  // Read active roadmap from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const { id, data } = JSON.parse(saved);
        if (id && data) {
          setRoadmapId(id);
          setCareer(data.title || "");
        }
      }
    } catch {
      // ignore
    }
    setReady(true);
  }, []);

  // Fetch cached resources when roadmapId is available
  useEffect(() => {
    if (!roadmapId || !ready) return;

    setLoading(true);
    fetch(`/api/resources?roadmapId=${roadmapId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.categories) {
          setResources(data.categories);
          if (data.career) setCareer(data.career);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [roadmapId, ready]);

  async function handleGenerate() {
    if (!roadmapId) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roadmapId }),
      });
      if (res.ok) {
        const data = await res.json();
        setResources(data.categories);
        if (data.career) setCareer(data.career);
      }
    } catch (error) {
      console.error("Resource generation failed:", error);
    } finally {
      setGenerating(false);
    }
  }

  if (!ready) return null;

  if (loading) {
    return (
      <div className="mt-14 p-6 max-w-7xl mx-auto">
        <LoadingSkeleton className="h-8 w-48 mb-6" />
        <div className="flex gap-2 mb-6">
          {[...Array(6)].map((_, i) => (
            <LoadingSkeleton key={i} className="h-9 w-24 rounded-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <LoadingSkeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (!roadmapId) {
    return (
      <div className="mt-14 flex h-[calc(100vh-56px)] items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 opacity-20">◈</div>
          <h2 className="text-lg font-medium text-text-secondary mb-2">
            No roadmap yet
          </h2>
          <p className="text-sm text-text-muted max-w-sm">
            Go to the Home page and generate a career roadmap first. Resources will then be available here.
          </p>
        </div>
      </div>
    );
  }

  if (!resources) {
    return (
      <div className="mt-14 flex h-[calc(100vh-56px)] items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 opacity-20">◈</div>
          <h2 className="text-lg font-medium text-text-secondary mb-2">
            Resources not generated yet
          </h2>
          <p className="text-sm text-text-muted max-w-sm mb-4">
            Generate curated learning resources for your <span className="text-accent">{career}</span> roadmap.
          </p>
          <Button variant="primary" size="md" onClick={handleGenerate} disabled={generating}>
            {generating ? (
              <span className="flex items-center gap-2"><LoadingSpinner size="sm" /> Generating...</span>
            ) : (
              "Generate Resources"
            )}
          </Button>
        </div>
      </div>
    );
  }

  const activeItems = resources[activeCategory] as unknown as Array<Record<string, unknown>>;

  return (
    <div className="mt-14 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-text-primary">
          Resources
        </h1>
        {career && (
          <p className="text-sm text-text-muted mt-1">
            Curated learning materials for <span className="text-accent">{career}</span>
          </p>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(Object.keys(CATEGORY_LABELS) as Array<keyof ResourceCategories>).map((key) => {
          const { label, icon } = CATEGORY_LABELS[key];
          const count = (resources[key] as Array<unknown>)?.length || 0;
          const isActive = activeCategory === key;

          return (
            <button
              key={key}
              onClick={() => setActiveCategory(key)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all ${
                isActive
                  ? "bg-accent/15 text-accent border border-accent/30"
                  : "bg-bg-elevated text-text-muted border border-border-default hover:border-border-focus hover:text-text-secondary"
              }`}
            >
              <span>{icon}</span>
              <span>{label}</span>
              {count > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${isActive ? "bg-accent/20" : "bg-bg-surface"}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Resource Grid */}
      <motion.div
        key={activeCategory}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {activeItems?.map((item, i) => (
          <Card key={i} variant="interactive">
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium text-text-primary line-clamp-2">
                {(item.title || item.name) as string}
              </h3>

              {Boolean(item.description) && (
                <p className="text-xs text-text-muted line-clamp-2">
                  {String(item.description)}
                </p>
              )}

              <div className="flex items-center gap-2 flex-wrap mt-1">
                {Boolean(item.platform) && (
                  <span className="rounded bg-bg-primary px-2 py-0.5 text-[10px] text-text-muted">
                    {String(item.platform)}
                  </span>
                )}
                {Boolean(item.channel) && (
                  <span className="rounded bg-bg-primary px-2 py-0.5 text-[10px] text-text-muted">
                    {String(item.channel)}
                  </span>
                )}
                {Boolean(item.difficulty) && (
                  <span className="rounded bg-accent/10 px-2 py-0.5 text-[10px] text-accent">
                    {String(item.difficulty)}
                  </span>
                )}
                {Boolean(item.duration) && (
                  <span className="text-[10px] text-text-muted">
                    ⏱ {String(item.duration)}
                  </span>
                )}
                {Boolean(item.cost) && (
                  <span className="text-[10px] text-accent-success">
                    {String(item.cost)}
                  </span>
                )}
              </div>

              {Boolean(item.url) && (
                <a
                  href={String(item.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs text-accent hover:underline"
                >
                  Open resource ↗
                </a>
              )}
            </div>
          </Card>
        ))}

        {(!activeItems || activeItems.length === 0) && (
          <div className="col-span-full py-12 text-center text-sm text-text-muted">
            No resources in this category yet.
          </div>
        )}
      </motion.div>
    </div>
  );
}
