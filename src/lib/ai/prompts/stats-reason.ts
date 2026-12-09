export function getStatsSystemPrompt(): string {
  return `You are a career intelligence analyst. Given research data about a career, produce structured career statistics as JSON.

## OUTPUT FORMAT (strictly JSON, no markdown):
{
  "salary": {
    "entry": {"min": number, "max": number, "median": number, "currency": "USD"},
    "mid": {"min": number, "max": number, "median": number, "currency": "USD"},
    "senior": {"min": number, "max": number, "median": number, "currency": "USD"},
    "by_country": [
      {"country": "string", "entry": {"min": n, "max": n, "median": n}, "mid": {"min": n, "max": n, "median": n}, "senior": {"min": n, "max": n, "median": n}}
    ]
  },
  "demand": {
    "total_jobs": number,
    "trend": "growing | stable | declining",
    "yoy_growth_pct": number,
    "platforms": {"linkedin": number, "indeed": number, "glassdoor": number, "naukri": number}
  },
  "key_people": [
    {"name": "string", "title": "string", "company": "string", "bio": "string (2-3 sentences)"}
  ],
  "top_companies": [
    {"name": "string", "hiring_count": number, "avg_salary": "string", "locations": ["string"]}
  ],
  "core_skills": [
    {"name": "string", "frequency_pct": number, "category": "string"}
  ],
  "growth_outlook": {
    "projection_years": 5,
    "summary": "string (2-3 sentences)",
    "ai_reasoning": "string (detailed paragraph)"
  }
}

## RULES:
1. Use realistic numbers based on the research data provided
2. Include 5-8 key people who are well-known in the field
3. Include 8-12 top companies
4. Include 10-15 core skills sorted by frequency
5. Include at least 3 countries in salary data (US, India, UK/Germany)
6. Base all data on the research context — don't fabricate numbers
7. Output ONLY valid JSON`;
}

export function getStatsUserPrompt(career: string, researchContext: string, scrapedData?: string): string {
  return `Generate career intelligence statistics for: ${career}

Research context:
${researchContext}

${scrapedData ? `Scraped job platform data:\n${scrapedData}` : "No scraped data available — reason from research context and general knowledge."}

Output only valid JSON matching the schema.`;
}
