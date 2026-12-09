# Career Companion — AI-Powered Career Roadmap Studio

## Complete Project Report

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Market Analysis — What Already Exists](#3-market-analysis--what-already-exists)
4. [Our Solution — What We Built](#4-our-solution--what-we-built)
5. [Key Differentiators](#5-key-differentiators)
6. [System Architecture](#6-system-architecture)
7. [Technical Requirements & Stack](#7-technical-requirements--stack)
8. [Feature Breakdown](#8-feature-breakdown)
9. [Data Flow & Pipeline](#9-data-flow--pipeline)
10. [Database Schema](#10-database-schema)
11. [API Reference](#11-api-reference)
12. [Design System](#12-design-system)
13. [Project Structure](#13-project-structure)
14. [Setup & Configuration](#14-setup--configuration)
15. [Future Scope](#15-future-scope)

---

## 1. Executive Summary

**Career Companion** is an AI-powered career roadmap platform that researches the web like a human, then generates interactive, graph-based career learning paths. Unlike existing tools that rely on static templates or generic AI responses, Career Companion performs real-time multi-source research across the internet — aggregating data from search engines, job platforms, and industry sources — before producing a personalized, data-backed roadmap.

The platform has three core modules:

| Module | Purpose |
|---|---|
| **Home** (Roadmap + Chat) | Interactive career roadmap graph with AI chat for modifications |
| **Resources** | AI-curated learning materials across 8 categories |
| **Intelligence** | Career market analytics — salary, demand, companies, key people |

**Project Stats:**
- **56 source files** across TypeScript/TSX/CSS
- **~4,300 lines** of handwritten code
- **15 API routes** powering the backend
- **5 custom React Flow node types** for graph visualization
- **7 parallel research queries** per roadmap generation
- **4 job platform scrapers** for real-time market data
- **8 resource categories** for learning material curation

---

## 2. Problem Statement

### The Core Problem

Career planning in 2026 is broken. Aspiring professionals face:

1. **Information Overload** — Thousands of blog posts, YouTube videos, and courses exist for any career path, but there's no structured way to organize them into an actionable learning roadmap.

2. **Generic Advice** — Existing career tools offer one-size-fits-all roadmaps that don't reflect the current market reality. A "Data Scientist" roadmap from 2023 looks nothing like what's needed in 2026.

3. **Disconnected Tools** — Users must manually juggle between:
   - Job boards (Indeed, LinkedIn) to understand market demand
   - Salary sites (Glassdoor, Levels.fyi) for compensation data
   - YouTube, Coursera, Udemy for learning resources
   - Reddit, Twitter, blogs for industry insights
   - Spreadsheets or Notion to track progress

4. **No Research-Backed Planning** — Most AI career tools simply prompt an LLM with "give me a roadmap for X" without any grounding in real-world data. The results are hallucinated, outdated, or overly generic.

5. **Static Roadmaps** — Existing roadmap tools produce static images or lists. There's no interactivity, no progress tracking, and no ability to modify the roadmap through conversation.

### Who It Affects

- **Students** deciding their specialization
- **Career Switchers** transitioning into tech or new fields
- **Self-Learners** navigating without formal mentorship
- **Job Seekers** needing to understand what the market actually values
- **Professionals** planning their next career milestone

### The Gap We're Filling

There is no single platform that:
- ✅ Researches the web in real-time before generating advice
- ✅ Produces interactive, graph-based roadmaps (not static lists)
- ✅ Provides career market intelligence (salary, demand, companies)
- ✅ Curates categorized learning resources from research
- ✅ Allows conversational modification of the roadmap
- ✅ Remembers context across sessions (per-career memory)

---

## 3. Market Analysis — What Already Exists

### Existing Solutions & Their Limitations

| Product | What It Does | Limitations |
|---|---|---|
| **roadmap.sh** | Community-driven static roadmaps for developer roles | Static images, no personalization, no AI, only tech roles, no market data |
| **ChatGPT / Claude** | Generic LLM-based career advice | No research grounding, hallucinated resources, no visualization, no persistence, no market data |
| **LinkedIn Career Explorer** | Shows career transitions and skills | LinkedIn-ecosystem locked, no roadmap generation, no learning resources |
| **Coursera / Udemy Career Paths** | Pre-built course sequences | Platform-locked (only their courses), no external resources, no market intelligence |
| **Glassdoor / Indeed** | Job listings, salary data | Pure job search, no roadmap, no learning guidance |
| **Levels.fyi** | Tech salary comparisons | Only salary data, only tech companies, no career path planning |
| **Career Karma** | Bootcamp matching | Focused on selling bootcamps, limited free features |
| **Notion / Trello Career Templates** | Manual career planning boards | Fully manual, no AI, no data, no research |
| **Google Gemini Career Advice** | AI career conversations | No persistent roadmap, no graph visualization, no market research integration |

### Market Gaps Identified

1. **No product combines AI + real-time research + interactive visualization.** Every tool does one thing (chat, or visualization, or job data) but none connects them.

2. **Static vs. dynamic.** roadmap.sh has great roadmaps but they're static PNGs from 2023. The world changes; roadmaps should too.

3. **Platform lock-in.** Coursera shows a "learning path" but only using Coursera courses. We aggregate YouTube, books, papers, podcasts, newsletters, communities, and tools.

4. **Missing intelligence layer.** No career tool tells you "here's who the key people are, here are the top companies hiring, here's the salary range by experience level and country, here's the 5-year growth outlook" — all in one view backed by scraped data.

---

## 4. Our Solution — What We Built

### Career Companion: Three Pages, One Mission

```
┌─────────────────────────────────────────────────────────────┐
│                     CAREER COMPANION                         │
├─────────────┬────────────────────┬──────────────────────────┤
│   HOME      │    RESOURCES       │    INTELLIGENCE           │
│             │                    │                            │
│  Interactive│  8-category        │  Career market             │
│  roadmap    │  learning          │  analytics                 │
│  graph      │  materials         │  dashboard                 │
│  + AI chat  │                    │                            │
├─────────────┴────────────────────┴──────────────────────────┤
│           Research Engine (Tavily + DuckDuckGo)              │
│           Job Scraper (Indeed, LinkedIn, Glassdoor, Naukri)  │
│           LLM (Ollama Cloud / OpenAI-compatible)            │
│           Memory (Memori Cloud — per-career context)         │
│           Database (MongoDB)                                 │
└─────────────────────────────────────────────────────────────┘
```

### Page 1: Home — Roadmap + Chat

- **Full-screen graph board** with a centered floating prompt bar
- User enters a career → system performs **7 parallel web searches**, aggregates findings, sends research context to LLM
- LLM generates **15–30 nodes** (skills, roles, projects, certifications, milestones) with proper dependency edges
- **Dagre layout engine** computes hierarchical positioning
- **React Flow** renders the interactive graph with 5 custom node types, zoom/pan, mini-map
- Post-generation: prompt bar dissolves into a **bottom-right chat popup** for conversational modifications
- **Multiple roadmaps** supported — switch between saved roadmaps or start fresh
- **Progress tracking bar** shows completed vs. total nodes
- Animated **skeleton graph loading** during generation

### Page 2: Resources — Curated Learning Materials

8 categories of AI-curated resources:

| Category | Examples |
|---|---|
| YouTube Playlists | Channel, duration, difficulty |
| Research Papers | Authors, year, abstract |
| Books | Author, level |
| Online Courses | Platform, duration, cost, rating |
| Communities | Platform, member count |
| Developer Tools | Description, category |
| Podcasts | Host |
| Newsletters | Frequency |

### Page 3: Intelligence — Career Market Analytics

Dashboard with 6 data cards:

| Card | Data |
|---|---|
| **Salary Ranges** | Entry/Mid/Senior + country breakdown (US, India, UK) |
| **Market Demand** | Total jobs, YoY growth %, trend direction, per-platform counts |
| **Core Skills** | Top 10–15 skills with frequency percentage |
| **Key People** | 5–8 industry leaders with bio |
| **Top Companies** | 8–12 companies with hiring count, avg salary, locations |
| **Growth Outlook** | 5-year projection + AI reasoning paragraph |

---

## 5. Key Differentiators

### What Makes This Different

| Feature | Career Companion | roadmap.sh | ChatGPT | LinkedIn |
|---|---|---|---|---|
| Real-time web research | ✅ 7 parallel queries | ❌ | ❌ | ❌ |
| Interactive graph visualization | ✅ React Flow | ❌ Static PNG | ❌ | ❌ |
| Multiple career roadmaps | ✅ Save/switch | ❌ | ❌ | ❌ |
| AI chat to modify roadmap | ✅ Streaming SSE | ❌ | ✅ (but no graph) | ❌ |
| Per-career persistent memory | ✅ Memori | ❌ | ✅ (limited) | ❌ |
| Market intelligence dashboard | ✅ 6 data cards | ❌ | ❌ | Partial |
| Job platform scraping | ✅ 4 platforms | ❌ | ❌ | ❌ LinkedIn only |
| 8-category resource curation | ✅ | ❌ | Partial | ❌ |
| Progress tracking | ✅ Per-node status | ❌ | ❌ | ❌ |
| Research sources cited | ✅ Up to 20 sources | ❌ | ❌ | ❌ |
| Self-hosted / BYOLLM | ✅ OpenAI-compatible | N/A | ❌ Proprietary | ❌ |

### The "Research-First" Approach

Most AI tools follow this pattern:
```
User Input → LLM (generic knowledge) → Output
```

Career Companion follows this pattern:
```
User Input → 7 Web Searches (parallel) → Dedup & Score → Research Context Document
     → LLM (grounded in real data) → Zod Validation → Output
```

This means:
- Recommendations reflect the **current** job market, not the LLM's training data cutoff
- Sources are **cited** — users can verify
- Skills mentioned are **cross-referenced** across multiple search results
- The LLM produces fewer hallucinations because it's constrained by real research

---

## 6. System Architecture

### High-Level Architecture

```
┌───────────────────────────────────────────────────────────┐
│                    CLIENT (Browser)                         │
│  Next.js 16 App Router • React 19 • Tailwind CSS v4       │
│  React Flow (@xyflow/react) • Framer Motion               │
├───────────────────────────────────────────────────────────┤
│                    NEXT.JS API ROUTES                       │
│  /api/roadmap/generate  →  Research + LLM + Validate       │
│  /api/chat              →  Streaming SSE + Memory          │
│  /api/resources         →  LLM Resource Curation           │
│  /api/intelligence      →  Scraping + Research + LLM       │
│  /api/auth/[...nextauth]→  JWT Authentication              │
├───────────────────────────────────────────────────────────┤
│                    SERVICES LAYER                           │
│                                                            │
│  ┌─────────────┐ ┌──────────────┐ ┌────────────────────┐  │
│  │  RESEARCH    │ │  AI CLIENT   │ │  JOB SCRAPER       │  │
│  │  ENGINE      │ │              │ │                    │  │
│  │ Tavily API   │ │ OpenAI SDK   │ │ Indeed             │  │
│  │ DuckDuckGo   │ │ (Ollama      │ │ LinkedIn (public)  │  │
│  │ (fallback)   │ │  compatible) │ │ Glassdoor          │  │
│  │              │ │              │ │ Naukri              │  │
│  │ 7 parallel   │ │ Chat         │ │                    │  │
│  │ queries per  │ │ Stream       │ │ Cheerio + Axios    │  │
│  │ career       │ │ Validate     │ │                    │  │
│  └─────────────┘ └──────────────┘ └────────────────────┘  │
│                                                            │
│  ┌─────────────┐ ┌──────────────┐ ┌────────────────────┐  │
│  │  LAYOUT     │ │  MEMORY      │ │  VALIDATION        │  │
│  │  ENGINE     │ │  SERVICE     │ │                    │  │
│  │ Dagre       │ │ Memori Cloud │ │ Zod v4 schemas     │  │
│  │ TB/LR       │ │ Per-career   │ │ Edge validation    │  │
│  │ hierarchical│ │ process_id   │ │ JSON extraction    │  │
│  │ layout      │ │ isolation    │ │ Retry logic        │  │
│  └─────────────┘ └──────────────┘ └────────────────────┘  │
├───────────────────────────────────────────────────────────┤
│                    DATA LAYER                               │
│  MongoDB (Mongoose 9)                                      │
│  Collections: users, roadmaps, resources,                  │
│               careerstats, chathistories                   │
└───────────────────────────────────────────────────────────┘
```

### Request Flow — Roadmap Generation

```
1. User types "AI Engineer" in the floating prompt bar
2. POST /api/roadmap/generate { career: "AI Engineer" }
3. conductResearch("AI Engineer")
   ├── "AI Engineer career roadmap 2026"        → Tavily (6 results)
   ├── "AI Engineer required skills"              → Tavily (6 results)
   ├── "AI Engineer learning path beginner..."    → Tavily (6 results)
   ├── "AI Engineer important certifications"     → Tavily (6 results)
   ├── "AI Engineer salary and job market"        → Tavily (6 results)
   ├── "AI Engineer portfolio projects"           → Tavily (6 results)
   └── "AI Engineer day in the life"              → Tavily (6 results)
   All 7 queries run in PARALLEL → Dedup by URL → Score & rank → Top 20
4. buildContextDocument() → Research context string (~5,000 words)
5. chatCompletion(systemPrompt + researchContext)
   → LLM generates JSON with 15-30 nodes and edges
6. extractJSON() → Strip markdown fences if present
7. validateRoadmap() → Zod parse + edge validation + node dedup
   If invalid → Retry with validation errors in prompt (1 retry)
8. MongoDB.findOneAndUpdate() → Upsert roadmap document
9. Return { roadmap: RoadmapData, _id: string }
10. Client: computeLayout(dagre) → React Flow renders graph
```

---

## 7. Technical Requirements & Stack

### Runtime Environment

| Requirement | Version |
|---|---|
| Node.js | 20+ |
| npm | 10+ |
| MongoDB | 7.0+ (local or Atlas) |
| Ollama Cloud / OpenAI-compatible API | Any model supporting function calling |

### Core Dependencies

| Package | Version | Purpose |
|---|---|---|
| `next` | 16.1.6 | React framework (App Router, Turbopack) |
| `react` | 19.2.3 | UI library with React Compiler support |
| `react-dom` | 19.2.3 | DOM rendering |
| `typescript` | 5.x | Type safety |
| `tailwindcss` | 4.x | CSS framework (v4 with `@theme inline`) |
| `@xyflow/react` | 12.10.1 | Interactive graph visualization |
| `dagre` | 0.8.5 | Hierarchical graph layout algorithm |
| `framer-motion` | 12.35.2 | Animation library |
| `mongoose` | 9.2.4 | MongoDB ODM |
| `next-auth` | 5.0.0-beta.30 | Authentication (JWT strategy) |
| `openai` | 6.27.0 | LLM client SDK (OpenAI-compatible) |
| `@tavily/core` | 0.7.2 | Web search API |
| `zod` | 4.3.6 | Schema validation |
| `cheerio` | 1.2.0 | HTML parsing for web scraping |
| `axios` | 1.13.6 | HTTP client |
| `bcryptjs` | 3.0.3 | Password hashing |
| `uuid` | 13.0.0 | Unique ID generation |

### External Services

| Service | Purpose | Required? |
|---|---|---|
| Ollama Cloud / OpenAI API | LLM completions | Yes |
| Tavily API | Web search | Yes (DuckDuckGo as fallback) |
| MongoDB | Data persistence | Yes |
| Memori Cloud | Per-career persistent memory | Optional |

### Environment Variables

```env
# AI
OLLAMA_CLOUD_URL=           # OpenAI-compatible endpoint
OLLAMA_API_KEY=             # API key
OLLAMA_MODEL=               # Model name (e.g., gpt-oss:20b)

# Search
TAVILY_API_KEY=             # Tavily web search API key

# Database
MONGODB_URI=                # MongoDB connection string

# Auth
NEXTAUTH_URL=               # Base URL (e.g., http://localhost:3000)
NEXTAUTH_SECRET=            # JWT signing secret

# Memory (optional)
MEMORI_API_KEY=             # Memori Cloud API key
```

---

## 8. Feature Breakdown

### 8.1 Roadmap Generation Engine

**Input:** Career name (string)
**Output:** Structured roadmap with 15–30 nodes and dependency edges

**Process:**
1. 7 targeted search queries executed in parallel via Tavily API
2. Results deduplicated by URL, scored, and ranked
3. Top 20 results compiled into a research context document
4. Commonly mentioned skills extracted via keyword matching
5. Research context + system prompt sent to LLM
6. LLM response parsed, JSON extracted (handles markdown fences)
7. Zod schema validation with edge integrity checks
8. On validation failure: retry with error details (1 retry max)
9. Saved to MongoDB (graceful — returns roadmap even if DB fails)

**Node Types:**
| Type | Icon Color | Purpose |
|---|---|---|
| `skill` | Default (#2e2e2e) | Technical or soft skills to learn |
| `role` | Warm (#332e28) | Job roles / positions |
| `project` | Cool (#282e33) | Hands-on portfolio projects |
| `certification` | Green (#2e3328) | Industry certifications |
| `milestone` | Purple (#33282e) | Career checkpoints |

**Edge Types:**
| Relationship | Visual | Meaning |
|---|---|---|
| `prerequisite` | Solid line | Must complete source before target |
| `recommended` | Animated dashed | Suggested order, not required |
| `parallel` | Dotted | Can be done simultaneously |
| `specialization` | Styled line | Advanced path branching |

### 8.2 Interactive Graph Visualization

- **React Flow** with 5 custom node components
- **Dagre** layout engine (top-to-bottom hierarchy)
- Pan, zoom (0.3x–1.5x), and fit-view
- **MiniMap** for navigation on large graphs
- **Node click** opens detail slide-out panel (description, level, time estimate, resources, market demand, salary impact, tags)
- Animated edges for recommended paths

### 8.3 AI Chat Interface

- **Streaming SSE** responses for real-time token display
- **Role-aware**: Pre-roadmap mode (career suggestions + generation) vs. post-roadmap mode (roadmap Q&A + modifications)
- **Context-enriched**: Loads roadmap summary + recent chat history (last 10 messages) into system prompt
- **Memory integration**: Queries Memori for relevant past interactions
- Chat history persisted to MongoDB per roadmap
- compact popup mode (380×500px) on the roadmap view

### 8.4 Resource Curation

8 categories of learning resources generated by LLM from roadmap context:

| Category | Fields |
|---|---|
| YouTube Playlists | title, url, channel, duration, difficulty |
| Research Papers | title, url, authors, year, abstract |
| Books | title, author, url, level |
| Online Courses | title, platform, url, duration, cost, rating |
| Communities | name, platform, url, members |
| Developer Tools | name, url, description, category |
| Podcasts | title, url, host |
| Newsletters | title, url, frequency |

3–8 items per category. Cached per roadmap in MongoDB.

### 8.5 Career Intelligence Dashboard

6 analytical cards powered by web research + job platform scraping:

| Card | Data Points |
|---|---|
| **Salary** | Entry/Mid/Senior ranges with min/max/median, USD, 3+ country breakdown |
| **Demand** | Total jobs, trend (growing/stable/declining), YoY growth %, per-platform counts |
| **Core Skills** | 10–15 skills sorted by mention frequency percentage |
| **Key People** | 5–8 industry leaders with title, company, 2-sentence bio |
| **Top Companies** | 8–12 companies with hiring count, avg salary, locations |
| **Growth Outlook** | 5-year projection summary + AI reasoning paragraph |

Data cached with 7-day TTL. "Refresh" button for force re-scrape.

### 8.6 Job Platform Scraping

4 platforms scraped in parallel:

| Platform | Data Extracted |
|---|---|
| Indeed | Job count, titles, companies, salary mentions |
| LinkedIn (public) | Job count, titles, companies |
| Glassdoor | Titles, companies, salary data |
| Naukri | Titles, companies, skills mentioned |

Uses Cheerio HTML parsing + Axios with browser-like User-Agent headers.
Aggregated into a formatted summary document fed to the LLM.

### 8.7 Authentication System

- **NextAuth v5** (beta) with JWT strategy
- **Credentials provider** (email + password)
- **bcryptjs** password hashing
- **Anonymous fallback** — all features work without login (userId = "anonymous")
- Sign-up page with auto-login after registration

### 8.8 Per-Career Memory

- **Memori Cloud** integration via REST API
- Each career gets an isolated `process_id` (format: `career_{name}_{userId}`)
- **Functions:**
  - `getCareerContext()` — retrieve relevant past interactions + summary before each chat
  - `storeInteraction()` — save user/assistant message pairs after each chat exchange
  - `storeRoadmapEvent()` — record roadmap generation events
  - `clearCareerMemory()` — wipe career-specific memory
- Gracefully degrades if MEMORI_API_KEY is not set

### 8.9 Multi-Roadmap Management

- All generated roadmaps saved to a localStorage list (`careerguide_roadmap_list`)
- Active roadmap persisted separately (`careerguide_active_roadmap`)
- **Roadmap switcher dropdown** on the graph view (top-left)
- **Previous roadmaps** shown on the centered prompt bar when creating new
- **Switch** — fetches full roadmap from MongoDB, updates active state
- **Delete** — removes from MongoDB + localStorage list
- **New Roadmap** — clears state, returns to prompt bar

---

## 9. Data Flow & Pipeline

### Roadmap Generation Pipeline

```
User Input ("AI Engineer")
        │
        ▼
┌──────────────────────┐
│   RESEARCH ENGINE    │
│                      │
│  7 queries parallel  │──→ Tavily API / DuckDuckGo
│  Dedup by URL        │
│  Top 20 ranked       │
│  Skill extraction    │
│  Context document    │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   AI GENERATION      │
│                      │
│  System prompt       │
│  + Research context  │──→ Ollama Cloud / OpenAI
│  + Few-shot examples │
│  = JSON roadmap      │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   VALIDATION         │
│                      │
│  extractJSON()       │
│  Zod schema parse    │
│  Edge integrity      │
│  Node dedup          │
│  Retry if invalid    │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   PERSISTENCE        │
│                      │
│  MongoDB upsert      │──→ Graceful (returns even if DB fails)
│  localStorage save   │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   VISUALIZATION      │
│                      │
│  Dagre layout        │
│  React Flow render   │
│  5 custom nodes      │
│  Custom edges        │
└──────────────────────┘
```

### Intelligence Pipeline

```
User clicks "Generate Intelligence"
        │
        ▼
┌──────────────────────────────────────────────┐
│              PARALLEL EXECUTION               │
│                                               │
│  ┌─────────────┐    ┌──────────────────────┐ │
│  │  RESEARCH   │    │  JOB SCRAPING        │ │
│  │  7 queries  │    │  Indeed ┐             │ │
│  │  Tavily API │    │  LinkedIn ├─ parallel │ │
│  │             │    │  Glassdoor│           │ │
│  │             │    │  Naukri  ┘            │ │
│  └──────┬──────┘    └──────────┬───────────┘ │
│         │                      │              │
│         └──────────┬───────────┘              │
│                    │                          │
└────────────────────┼──────────────────────────┘
                     ▼
         ┌──────────────────────┐
         │   AI REASONING       │
         │                      │
         │  Research + Scraped  │──→ LLM
         │  data combined       │
         │  = Career stats JSON │
         └──────────┬───────────┘
                    │
                    ▼
         ┌──────────────────────┐
         │   PERSISTENCE        │
         │                      │
         │  MongoDB upsert      │
         │  7-day TTL cache     │
         └──────────────────────┘
```

---

## 10. Database Schema

### Collections

#### `roadmaps`
```
{
  _id: ObjectId,
  userId: String,           // "anonymous" or user ID
  roadmapId: String,        // AI-generated (e.g., "ai_engineer")
  title: String,
  description: String,
  nodes: [{
    id, type, title, description, level,
    estimated_time, resources, status, metadata
  }],
  edges: [{
    id, source, target, relationship, label
  }],
  metadata: {
    estimated_duration, difficulty, ai_generated,
    research_sources, generated_at
  },
  createdAt, updatedAt      // Mongoose timestamps
}
Index: { userId: 1, roadmapId: 1 }
```

#### `resources`
```
{
  _id: ObjectId,
  userId: String,
  roadmapId: String,
  career: String,
  categories: {
    youtube_playlists, research_papers, books,
    courses, communities, tools, podcasts, newsletters
  },
  generatedAt: Date,
  createdAt, updatedAt
}
Index: { userId: 1, roadmapId: 1 }
```

#### `careerstats`
```
{
  _id: ObjectId,
  career: String,
  salary: { entry, mid, senior, by_country },
  demand: { total_jobs, trend, yoy_growth_pct, platforms },
  key_people: [{ name, title, company, bio }],
  top_companies: [{ name, hiring_count, avg_salary, locations }],
  core_skills: [{ name, frequency_pct, category }],
  growth_outlook: { projection_years, summary, ai_reasoning },
  sources: [String],
  scrapedAt: Date,
  nextRefreshAt: Date       // 7-day TTL
}
Index: { career: 1 }
```

#### `chathistories`
```
{
  _id: ObjectId,
  userId: String,
  roadmapId: String,
  messages: [{
    role: "user" | "assistant" | "system",
    content: String,
    timestamp: Date,
    action?: { type, payload }
  }],
  createdAt, updatedAt
}
Index: { userId: 1, roadmapId: 1 }
```

#### `users`
```
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  createdAt, updatedAt
}
Index: { email: 1 }
```

---

## 11. API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/[...nextauth]` | NextAuth handler (sign-in, session, etc.) |
| POST | `/api/auth/signup` | Create new user account |

### Roadmap

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/roadmap/generate` | Research + generate new roadmap |
| GET | `/api/roadmap/[id]` | Get roadmap by ID (`id=list` for all) |
| PUT | `/api/roadmap/[id]` | Update roadmap (node statuses, edits) |
| DELETE | `/api/roadmap/[id]` | Delete a roadmap |

### Chat

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat` | Streaming SSE chat with roadmap context |

### Resources

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/resources?roadmapId=X` | Get cached resources for roadmap |
| POST | `/api/resources` | Generate resources for roadmap |

### Intelligence

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/intelligence?career=X` | Get cached career stats |
| POST | `/api/intelligence` | Generate career intelligence |
| POST | `/api/intelligence/refresh` | Force-refresh intelligence data |

### Memory

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/memory` | Search or get summary for career memory |
| DELETE | `/api/memory` | Clear career-specific memory |

---

## 12. Design System

### Philosophy

Matte grey minimalism — no pure blacks, no pure whites. Warm accents on a neutral dark canvas. The UI should feel like a professional tool, not a toy.

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| `bg-primary` | `#1a1a1a` | Page background |
| `bg-surface` | `#242424` | Cards, panels |
| `bg-elevated` | `#2e2e2e` | Buttons, hover states |
| `bg-input` | `#1e1e1e` | Input fields |
| `border-default` | `#3a3a3a` | Borders |
| `border-focus` | `#555555` | Focus rings |
| `text-primary` | `#e8e8e8` | Headings, body |
| `text-secondary` | `#b0b0b0` | Secondary text |
| `text-muted` | `#888888` | Labels, hints |
| `accent` | `#c8b89a` | Primary accent (warm matte gold) |
| `accent-success` | `#6b8f71` | Completed, positive |
| `accent-warn` | `#b89a6b` | In-progress, caution |
| `accent-error` | `#b85c5c` | Error states |

### Typography

| Font | Variable | Usage |
|---|---|---|
| IBM Plex Sans | `--font-body` | Body text, UI elements |
| DM Mono | `--font-label` | Code, labels, tags |
| Fraunces | `--font-heading` | Headings, brand title |

### Tailwind CSS v4

Uses the new `@theme inline` directive (no `tailwind.config.ts`). All design tokens defined in `globals.css` and referenced via Tailwind utility classes.

---

## 13. Project Structure

```
CareerGuide/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Root layout (fonts, navbar, metadata)
│   │   ├── globals.css               # Design system (@theme inline)
│   │   ├── page.tsx                  # Home — roadmap canvas + chat popup
│   │   ├── resources/
│   │   │   └── page.tsx              # Resources — 8-category learning materials
│   │   ├── intelligence/
│   │   │   └── page.tsx              # Intelligence — career analytics dashboard
│   │   ├── auth/
│   │   │   ├── signin/page.tsx       # Sign-in page
│   │   │   └── signup/page.tsx       # Sign-up page
│   │   └── api/
│   │       ├── roadmap/
│   │       │   ├── generate/route.ts # Research + LLM generation
│   │       │   └── [id]/route.ts     # CRUD operations
│   │       ├── chat/route.ts         # Streaming SSE chat
│   │       ├── resources/route.ts    # Resource generation + cache
│   │       ├── intelligence/
│   │       │   ├── route.ts          # Intelligence generation + cache
│   │       │   └── refresh/route.ts  # Force refresh
│   │       ├── memory/route.ts       # Memori memory operations
│   │       └── auth/
│   │           ├── [...nextauth]/route.ts
│   │           └── signup/route.ts
│   ├── components/
│   │   ├── roadmap/
│   │   │   ├── RoadmapCanvas.tsx     # React Flow wrapper
│   │   │   ├── nodes/
│   │   │   │   ├── SkillNode.tsx     # Skill node component
│   │   │   │   ├── RoleNode.tsx      # Role node component
│   │   │   │   ├── ProjectNode.tsx   # Project node component
│   │   │   │   ├── CertNode.tsx      # Certification node component
│   │   │   │   └── MilestoneNode.tsx # Milestone node component
│   │   │   └── edges/
│   │   │       └── CustomEdge.tsx    # Styled edge component
│   │   ├── chat/
│   │   │   ├── ChatPanel.tsx         # Chat container + streaming
│   │   │   ├── ChatMessage.tsx       # Message bubble component
│   │   │   └── ChatInput.tsx         # Text input with Enter-to-send
│   │   └── ui/
│   │       ├── Navbar.tsx            # Navigation with animated indicator
│   │       ├── Button.tsx            # 3 variants (primary, secondary, ghost)
│   │       ├── Card.tsx              # 3 variants (default, outlined, elevated)
│   │       └── LoadingStates.tsx     # Dots, skeleton, spinner
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── client.ts            # OpenAI SDK wrapper
│   │   │   ├── validate.ts          # Zod schemas + JSON extraction
│   │   │   └── prompts/
│   │   │       ├── roadmap-system.ts # Roadmap generation prompt
│   │   │       ├── roadmap-edit.ts   # Chat edit system prompt
│   │   │       ├── resources-gen.ts  # Resource curation prompt
│   │   │       └── stats-reason.ts   # Intelligence analysis prompt
│   │   ├── research/
│   │   │   ├── researcher.ts        # Multi-query research engine
│   │   │   ├── tavily.ts            # Tavily API client
│   │   │   └── duckduckgo.ts        # DuckDuckGo fallback
│   │   ├── scraper/
│   │   │   ├── platforms.ts         # Indeed, LinkedIn, Glassdoor, Naukri
│   │   │   └── aggregator.ts        # Parallel scraping + formatting
│   │   ├── memory/
│   │   │   ├── memori-client.ts     # Memori Cloud API wrapper
│   │   │   └── career-memory.ts     # Memory integration layer
│   │   ├── layout/
│   │   │   └── dagre.ts             # Dagre graph layout computation
│   │   ├── db/
│   │   │   ├── connection.ts        # MongoDB singleton connection
│   │   │   └── models/
│   │   │       ├── Roadmap.ts
│   │   │       ├── Resource.ts
│   │   │       ├── CareerStats.ts
│   │   │       ├── ChatHistory.ts
│   │   │       └── User.ts
│   │   └── auth.ts                  # NextAuth v5 configuration
│   └── types/
│       ├── roadmap.ts               # Roadmap data types
│       ├── resources.ts             # Resource category types
│       ├── intelligence.ts          # Career stats types
│       ├── chat.ts                  # Chat message types
│       └── next-auth.d.ts           # NextAuth type augmentation
├── .env.local                        # Environment variables
├── package.json
├── tsconfig.json
├── next.config.ts
└── postcss.config.mjs
```

---

## 14. Setup & Configuration

### Prerequisites

- Node.js 20+
- MongoDB 7.0+ running locally or MongoDB Atlas
- Tavily API key (free tier: 1,000 searches/month)
- Ollama Cloud or any OpenAI-compatible API endpoint

### Installation

```bash
# Clone
git clone <repo-url>
cd CareerGuide

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your API keys

# Start development server
npm run dev
```

### Environment Configuration

```env
# Required
OLLAMA_CLOUD_URL=https://your-ollama-endpoint.com/v1
OLLAMA_API_KEY=your-api-key
OLLAMA_MODEL=gpt-oss:20b
TAVILY_API_KEY=tvly-xxxxxxxxxxxxx
MONGODB_URI=mongodb://localhost:27017/careerguide
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret-string

# Optional
MEMORI_API_KEY=your-memori-api-key
```

### Build & Deploy

```bash
# Production build
npm run build

# Start production server
npm start
```

---

## 15. Future Scope

### Planned Enhancements

| Feature | Description | Priority |
|---|---|---|
| **Roadmap collaboration** | Share roadmaps with others, collaborative editing | High |
| **Node completion tracking** | Mark nodes as complete, auto-advance dependencies | High |
| **Roadmap versioning** | Track changes over time, diff between versions | Medium |
| **Export** | PDF/PNG export of roadmap graph | Medium |
| **Custom nodes** | Users add their own nodes beyond AI generation | Medium |
| **Notifications** | Reminders for learning goals and deadlines | Low |
| **Mobile responsive** | Full mobile-optimized layout | Medium |
| **Gamification** | XP, streaks, achievements for completing nodes | Low |
| **Team dashboards** | Organizations track team skill development | Future |
| **Plugin system** | Integrate with Notion, Obsidian, Google Calendar | Future |

### Technical Improvements

- **WebSocket chat** — Replace SSE with WebSocket for bidirectional communication
- **Rate limiting** — Add API rate limiting for production deployment
- **Caching layer** — Redis for frequently accessed roadmaps
- **Background jobs** — Queue-based research and scraping for better reliability
- **Testing** — Jest/Vitest unit tests, Playwright E2E tests
- **CI/CD** — GitHub Actions pipeline for lint, test, build, deploy
- **Docker** — Containerized deployment with docker-compose

---

## Appendix: Technology Justification

| Choice | Why |
|---|---|
| **Next.js 16 App Router** | Server components, API routes, streaming, Turbopack — all-in-one framework |
| **React 19** | React Compiler for auto-memoization, concurrent features |
| **React Flow** | Best-in-class interactive graph rendering for React |
| **Dagre** | Battle-tested hierarchical DAG layout algorithm |
| **Tailwind v4** | CSS-first configuration, smaller bundle, `@theme inline` tokens |
| **Framer Motion** | Smooth animations that integrate naturally with React |
| **MongoDB** | Flexible schema for evolving roadmap/resource structures |
| **OpenAI SDK** | Compatible with any OpenAI-compatible endpoint (Ollama, vLLM, Together.ai) |
| **Tavily** | Purpose-built search API for AI applications (structured results, relevance scoring) |
| **Zod v4** | Runtime type validation for LLM outputs (critical for JSON reliability) |
| **Cheerio** | Lightweight HTML parsing for job scraper (no browser overhead) |
| **Memori** | External persistent memory service — avoids building custom vector DB |

---

*Career Companion — Built with research-first AI, interactive visualization, and career intelligence.*

*Project version: 0.1.0 | Generated: March 2026*
