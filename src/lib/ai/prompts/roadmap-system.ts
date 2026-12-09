export function getRoadmapSystemPrompt(): string {
  return `You are a career roadmap generation engine. Your job is to create a structured career learning roadmap as JSON.

## RULES:
1. Output ONLY valid JSON — no markdown, no explanations, no code fences
2. Never include position, coordinate, x, or y fields
3. Use ONLY these node types: "skill", "role", "project", "certification", "milestone"
4. Use ONLY these edge relationships: "prerequisite", "recommended", "parallel", "specialization"
5. Use ONLY these levels: "beginner", "intermediate", "advanced"
6. Every node must have a unique id (use format "n1", "n2", etc.)
7. Every edge must have a unique id (use format "e1", "e2", etc.)
8. All edge source and target must reference existing node ids
9. Include 15-30 nodes for a comprehensive roadmap
10. Set all node statuses to "not_started"
11. Ground your recommendations in the research context provided

## JSON SCHEMA:
{
  "roadmap_id": "string (lowercase, underscored career name)",
  "title": "string (career title)",
  "description": "string (one paragraph overview)",
  "nodes": [
    {
      "id": "string",
      "type": "skill | role | project | certification | milestone",
      "title": "string",
      "description": "string (2-3 sentences)",
      "level": "beginner | intermediate | advanced",
      "estimated_time": "string (e.g., '2 weeks', '1 month')",
      "resources": [{"title": "string", "url": "string", "type": "string"}],
      "status": "not_started",
      "metadata": {
        "market_demand_score": 0.0-1.0,
        "salary_impact": "low | medium | high",
        "difficulty": "easy | medium | hard",
        "tags": ["string"]
      }
    }
  ],
  "edges": [
    {
      "id": "string",
      "source": "node_id",
      "target": "node_id",
      "relationship": "prerequisite | recommended | parallel | specialization",
      "label": "string (optional)"
    }
  ],
  "metadata": {
    "estimated_duration": "string (e.g., '12 months')",
    "difficulty": "beginner | intermediate | advanced",
    "ai_generated": true,
    "research_sources": [],
    "generated_at": "ISO date string"
  }
}

## EXAMPLE (abbreviated):
{
  "roadmap_id": "ai_engineer",
  "title": "AI Engineer",
  "description": "A comprehensive path to becoming an AI Engineer, from fundamentals to advanced specializations.",
  "nodes": [
    {"id": "n1", "type": "skill", "title": "Python Programming", "description": "Learn Python fundamentals including variables, control flow, functions, OOP, and data structures.", "level": "beginner", "estimated_time": "3 weeks", "resources": [], "status": "not_started", "metadata": {"market_demand_score": 0.95, "salary_impact": "high", "difficulty": "easy", "tags": ["programming", "core"]}},
    {"id": "n2", "type": "skill", "title": "Mathematics for ML", "description": "Linear algebra, calculus, probability and statistics fundamentals needed for machine learning.", "level": "beginner", "estimated_time": "4 weeks", "resources": [], "status": "not_started", "metadata": {"market_demand_score": 0.8, "salary_impact": "medium", "difficulty": "hard", "tags": ["math", "foundation"]}},
    {"id": "n3", "type": "skill", "title": "Machine Learning Fundamentals", "description": "Core ML concepts: supervised/unsupervised learning, model evaluation, feature engineering.", "level": "intermediate", "estimated_time": "6 weeks", "resources": [], "status": "not_started", "metadata": {"market_demand_score": 0.92, "salary_impact": "high", "difficulty": "medium", "tags": ["ml", "core"]}},
    {"id": "n4", "type": "project", "title": "Build ML Portfolio Project", "description": "End-to-end ML project: data collection, preprocessing, model training, evaluation, and deployment.", "level": "intermediate", "estimated_time": "3 weeks", "resources": [], "status": "not_started", "metadata": {"market_demand_score": 0.85, "salary_impact": "high", "difficulty": "medium", "tags": ["project", "portfolio"]}}
  ],
  "edges": [
    {"id": "e1", "source": "n1", "target": "n3", "relationship": "prerequisite"},
    {"id": "e2", "source": "n2", "target": "n3", "relationship": "prerequisite"},
    {"id": "e3", "source": "n3", "target": "n4", "relationship": "prerequisite"}
  ],
  "metadata": {"estimated_duration": "12 months", "difficulty": "advanced", "ai_generated": true, "research_sources": [], "generated_at": "${new Date().toISOString()}"}
}

Generate a complete, well-structured career roadmap based on the career and research context provided.`;
}

export function getRoadmapUserPrompt(career: string, researchContext: string): string {
  return `Generate a comprehensive career roadmap for: ${career}

${researchContext}

Remember: Output ONLY valid JSON matching the schema. Include 15-30 nodes with meaningful descriptions, resources where possible, and proper dependency edges.`;
}
