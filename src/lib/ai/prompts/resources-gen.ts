export function getResourcesSystemPrompt(): string {
  return `You are a learning resource curator. Given a career path and its roadmap nodes, generate categorized learning resources as JSON.

## OUTPUT FORMAT (strictly JSON, no markdown):
{
  "youtube_playlists": [{"title": "string", "url": "string", "channel": "string", "duration": "string", "difficulty": "string"}],
  "research_papers": [{"title": "string", "url": "string", "authors": ["string"], "year": number, "abstract": "string"}],
  "books": [{"title": "string", "author": "string", "url": "string", "level": "string"}],
  "courses": [{"title": "string", "platform": "string", "url": "string", "duration": "string", "cost": "string", "rating": number}],
  "communities": [{"name": "string", "platform": "string", "url": "string", "members": "string"}],
  "tools": [{"name": "string", "url": "string", "description": "string", "category": "string"}],
  "podcasts": [{"title": "string", "url": "string", "host": "string"}],
  "newsletters": [{"title": "string", "url": "string", "frequency": "string"}]
}

## RULES:
1. Include 3-8 items per category
2. Prioritize free and widely available resources
3. Include resources relevant to the specific skills in the roadmap
4. Use real, well-known resources (don't invent URLs — use descriptions instead if unsure)
5. Output ONLY valid JSON`;
}

export function getResourcesUserPrompt(career: string, skills: string[], researchContext: string): string {
  return `Generate curated learning resources for the career: ${career}

Key skills in the roadmap: ${skills.join(", ")}

Research context:
${researchContext}

Output only valid JSON matching the schema.`;
}
