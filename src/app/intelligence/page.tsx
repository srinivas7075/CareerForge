"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LoadingSkeleton, LoadingSpinner } from "@/components/ui/LoadingStates";
import type { CareerStats } from "@/types/intelligence";

const STORAGE_KEY = "careerguide_active_roadmap";

export default function IntelligencePage() {
  const [stats, setStats] = useState<CareerStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [career, setCareer] = useState<string>("");
  const [ready, setReady] = useState(false);

  // Read active career from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const { data } = JSON.parse(saved);
        if (data?.title) {
          setCareer(data.title);
        }
      }
    } catch {
      // ignore
    }
    setReady(true);
  }, []);

  // Fetch cached stats when career is available
  useEffect(() => {
    if (!career || !ready) return;

    setLoading(true);
    fetch(`/api/intelligence?career=${encodeURIComponent(career)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.salary) {
          setStats(data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [career, ready]);

  async function handleGenerate() {
    if (!career) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ career }),
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Intelligence generation failed:", error);
    } finally {
      setGenerating(false);
    }
  }

  async function handleRefresh() {
    if (!career) return;
    setRefreshing(true);
    try {
      const res = await fetch("/api/intelligence/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ career }),
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Refresh failed:", error);
    } finally {
      setRefreshing(false);
    }
  }

  if (!ready) return null;

  if (loading) {
    return (
      <div className="mt-14 p-6 max-w-7xl mx-auto">
        <LoadingSkeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <LoadingSkeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  if (!career) {
    return (
      <div className="mt-14 flex h-[calc(100vh-56px)] items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 opacity-20">◇</div>
          <h2 className="text-lg font-medium text-text-secondary mb-2">
            No career selected
          </h2>
          <p className="text-sm text-text-muted max-w-sm">
            Go to the Home page and generate a career roadmap first. Intelligence data will then be available here.
          </p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="mt-14 flex h-[calc(100vh-56px)] items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 opacity-20">◇</div>
          <h2 className="text-lg font-medium text-text-secondary mb-2">
            Intelligence not generated yet
          </h2>
          <p className="text-sm text-text-muted max-w-sm mb-4">
            Generate salary data, job market demand, top companies, and more for <span className="text-accent">{career}</span>.
          </p>
          <Button variant="primary" size="md" onClick={handleGenerate} disabled={generating}>
            {generating ? (
              <span className="flex items-center gap-2"><LoadingSpinner size="sm" /> Analyzing market...</span>
            ) : (
              "Generate Intelligence"
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-14 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-text-primary">
            Career Intelligence
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Market insights for <span className="text-accent">{stats.career}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {stats.scrapedAt && (
            <span className="text-[10px] text-text-muted">
              Updated: {new Date(stats.scrapedAt).toLocaleDateString()}
            </span>
          )}
          <Button variant="secondary" size="sm" onClick={handleRefresh} disabled={refreshing}>
            {refreshing ? <LoadingSpinner size="sm" /> : "Refresh Stats"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Salary Card */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-1">
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-4">
            Salary Ranges (USD)
          </h3>
          <div className="space-y-4">
            {(["entry", "mid", "senior"] as const).map((level) => {
              const data = stats.salary?.[level];
              if (!data) return null;
              const max = stats.salary.senior?.max || 200000;
              return (
                <div key={level}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-text-secondary capitalize">{level}</span>
                    <span className="text-text-primary">
                      ${data.min?.toLocaleString()} – ${data.max?.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-bg-elevated overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(data.median / max) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                      className="h-full rounded-full bg-accent"
                    />
                  </div>
                  <div className="text-[10px] text-text-muted mt-0.5">
                    Median: ${data.median?.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Demand Card */}
        <Card>
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-4">
            Job Market Demand
          </h3>
          <div className="text-center mb-4">
            <div className="text-3xl font-semibold text-text-primary">
              {stats.demand?.total_jobs?.toLocaleString() || "N/A"}
            </div>
            <div className="text-xs text-text-muted">Active job postings</div>
          </div>
          <div className="flex items-center justify-center gap-2 mb-4">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                stats.demand?.trend === "growing"
                  ? "bg-accent-success/20 text-accent-success"
                  : stats.demand?.trend === "declining"
                    ? "bg-accent-error/20 text-accent-error"
                    : "bg-accent-warn/20 text-accent-warn"
              }`}
            >
              {stats.demand?.trend || "unknown"} ({stats.demand?.yoy_growth_pct > 0 ? "+" : ""}
              {stats.demand?.yoy_growth_pct}% YoY)
            </span>
          </div>
          {stats.demand?.platforms && (
            <div className="space-y-2">
              {Object.entries(stats.demand.platforms).map(([platform, count]) =>
                count ? (
                  <div key={platform} className="flex justify-between text-xs">
                    <span className="text-text-muted capitalize">{platform}</span>
                    <span className="text-text-secondary">{count.toLocaleString()}</span>
                  </div>
                ) : null
              )}
            </div>
          )}
        </Card>

        {/* Core Skills */}
        <Card>
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-4">
            Core Skills
          </h3>
          <div className="space-y-2.5">
            {stats.core_skills?.slice(0, 10).map((skill) => (
              <div key={skill.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-text-secondary">{skill.name}</span>
                  <span className="text-text-muted">{skill.frequency_pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-bg-elevated overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${skill.frequency_pct}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full bg-accent-soft"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Key People */}
        <Card className="col-span-1 md:col-span-2">
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-4">
            Key People in the Field
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {stats.key_people?.map((person, idx) => (
              <div
                key={`${person.name}-${idx}`}
                className="rounded-lg border border-border-default bg-bg-elevated p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-bg-surface border border-border-default flex items-center justify-center text-xs text-text-muted">
                    {person.name?.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-text-primary">{person.name}</div>
                    <div className="text-[10px] text-text-muted">
                      {person.title} at {person.company}
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-xs text-text-muted line-clamp-2">{person.bio}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Companies */}
        <Card>
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-4">
            Top Companies Hiring
          </h3>
          <div className="space-y-3">
            {stats.top_companies?.slice(0, 8).map((company) => (
              <div
                key={company.name}
                className="flex items-center justify-between rounded-lg border border-border-default bg-bg-elevated px-3 py-2"
              >
                <div>
                  <div className="text-sm font-medium text-text-primary">{company.name}</div>
                  {company.locations && (
                    <div className="text-[10px] text-text-muted">
                      {company.locations.slice(0, 3).join(", ")}
                    </div>
                  )}
                </div>
                {company.hiring_count && (
                  <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] text-accent">
                    {company.hiring_count} jobs
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Growth Outlook */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-3">
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wide mb-4">
            {stats.growth_outlook?.projection_years || 5}-Year Growth Outlook
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            {stats.growth_outlook?.summary}
          </p>
          {stats.growth_outlook?.ai_reasoning && (
            <div className="mt-4 rounded-lg border border-border-default bg-bg-elevated p-4">
              <div className="text-[10px] text-text-muted uppercase tracking-wide mb-2">
                AI Analysis
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                {stats.growth_outlook.ai_reasoning}
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
