import {
  scrapeIndeed,
  scrapeLinkedInPublic,
  scrapeGlassdoor,
  scrapeNaukri,
  type ScrapedJobData,
} from "./platforms";

export async function scrapeJobPlatforms(career: string): Promise<string> {
  const results = await Promise.allSettled([
    scrapeIndeed(career),
    scrapeLinkedInPublic(career),
    scrapeGlassdoor(career),
    scrapeNaukri(career),
  ]);

  const scraped: ScrapedJobData[] = results
    .filter((r) => r.status === "fulfilled")
    .map((r) => (r as PromiseFulfilledResult<ScrapedJobData>).value)
    .filter((r) => r.jobCount > 0 || r.titles.length > 0);

  if (scraped.length === 0) {
    return "";
  }

  return formatScrapedData(scraped);
}

function formatScrapedData(data: ScrapedJobData[]): string {
  const sections: string[] = ["=== SCRAPED JOB PLATFORM DATA ===\n"];

  for (const platform of data) {
    sections.push(`## ${platform.platform.toUpperCase()}`);
    sections.push(`Job Count: ${platform.jobCount}`);

    if (platform.titles.length > 0) {
      sections.push(`Common Titles: ${platform.titles.slice(0, 8).join(", ")}`);
    }

    if (platform.companies.length > 0) {
      sections.push(`Top Companies: ${platform.companies.slice(0, 8).join(", ")}`);
    }

    if (platform.salaryMentions.length > 0) {
      sections.push(`Salary Data: ${platform.salaryMentions.join("; ")}`);
    }

    if (platform.skills.length > 0) {
      sections.push(`Skills Mentioned: ${platform.skills.slice(0, 15).join(", ")}`);
    }

    sections.push("");
  }

  // Aggregate totals
  const totalJobs = data.reduce((sum, d) => sum + d.jobCount, 0);
  const allCompanies = [...new Set(data.flatMap((d) => d.companies))];
  const allSkills = [...new Set(data.flatMap((d) => d.skills))];

  sections.push("## AGGREGATE SUMMARY");
  sections.push(`Total Jobs Across Platforms: ~${totalJobs}`);
  sections.push(`Unique Companies Hiring: ${allCompanies.slice(0, 15).join(", ")}`);

  if (allSkills.length > 0) {
    sections.push(`Most Mentioned Skills: ${allSkills.slice(0, 20).join(", ")}`);
  }

  return sections.join("\n");
}
