import axios from "axios";
import * as cheerio from "cheerio";

export interface ScrapedJobData {
  platform: string;
  jobCount: number;
  titles: string[];
  salaryMentions: string[];
  skills: string[];
  companies: string[];
}

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9",
  "Accept-Language": "en-US,en;q=0.9",
};

export async function scrapeIndeed(career: string): Promise<ScrapedJobData> {
  const query = encodeURIComponent(career);
  const url = `https://www.indeed.com/jobs?q=${query}&l=`;

  try {
    const { data } = await axios.get(url, {
      headers: HEADERS,
      timeout: 10000,
    });

    const $ = cheerio.load(data);
    const titles: string[] = [];
    const companies: string[] = [];
    const salaryMentions: string[] = [];
    const skills: string[] = [];

    $(".job_seen_beacon, .jobsearch-ResultsList .result").each((_, el) => {
      const title = $(el).find("h2 a span, .jobTitle span").text().trim();
      if (title) titles.push(title);

      const company = $(el).find(".company, .companyName").text().trim();
      if (company) companies.push(company);

      const salary = $(el).find(".salary-snippet, .estimated-salary").text().trim();
      if (salary) salaryMentions.push(salary);
    });

    // Extract count from search results
    const countText = $(".jobsearch-JobCountAndSortPane-jobCount").text();
    const countMatch = countText.match(/[\d,]+/);
    const jobCount = countMatch ? parseInt(countMatch[0].replace(/,/g, ""), 10) : titles.length;

    return {
      platform: "indeed",
      jobCount,
      titles: [...new Set(titles)].slice(0, 15),
      salaryMentions: [...new Set(salaryMentions)],
      skills,
      companies: [...new Set(companies)].slice(0, 10),
    };
  } catch {
    return { platform: "indeed", jobCount: 0, titles: [], salaryMentions: [], skills: [], companies: [] };
  }
}

export async function scrapeLinkedInPublic(career: string): Promise<ScrapedJobData> {
  const query = encodeURIComponent(career);
  const url = `https://www.linkedin.com/jobs/search?keywords=${query}&position=1&pageNum=0`;

  try {
    const { data } = await axios.get(url, {
      headers: HEADERS,
      timeout: 10000,
    });

    const $ = cheerio.load(data);
    const titles: string[] = [];
    const companies: string[] = [];

    $(".base-search-card__title, .base-card__full-link").each((_, el) => {
      const title = $(el).text().trim();
      if (title && title.length < 120) titles.push(title);
    });

    $(".base-search-card__subtitle, .hidden-nested-link").each((_, el) => {
      const company = $(el).text().trim();
      if (company) companies.push(company);
    });

    const countEl = $(".results-context-header__job-count").text().trim();
    const countMatch = countEl.match(/[\d,]+/);
    const jobCount = countMatch ? parseInt(countMatch[0].replace(/,/g, ""), 10) : titles.length;

    return {
      platform: "linkedin",
      jobCount,
      titles: [...new Set(titles)].slice(0, 15),
      salaryMentions: [],
      skills: [],
      companies: [...new Set(companies)].slice(0, 10),
    };
  } catch {
    return { platform: "linkedin", jobCount: 0, titles: [], salaryMentions: [], skills: [], companies: [] };
  }
}

export async function scrapeGlassdoor(career: string): Promise<ScrapedJobData> {
  const query = encodeURIComponent(career.replace(/ /g, "-"));
  const url = `https://www.glassdoor.com/Job/${query}-jobs-SRCH_KO0,${career.length}.htm`;

  try {
    const { data } = await axios.get(url, {
      headers: HEADERS,
      timeout: 10000,
    });

    const $ = cheerio.load(data);
    const titles: string[] = [];
    const companies: string[] = [];
    const salaryMentions: string[] = [];

    $("[data-test='job-title'], .jobTitle").each((_, el) => {
      const title = $(el).text().trim();
      if (title) titles.push(title);
    });

    $("[data-test='emp-name'], .employerName").each((_, el) => {
      const company = $(el).text().trim();
      if (company) companies.push(company);
    });

    $("[data-test='detailSalary'], .salary").each((_, el) => {
      const salary = $(el).text().trim();
      if (salary) salaryMentions.push(salary);
    });

    return {
      platform: "glassdoor",
      jobCount: titles.length,
      titles: [...new Set(titles)].slice(0, 15),
      salaryMentions: [...new Set(salaryMentions)],
      skills: [],
      companies: [...new Set(companies)].slice(0, 10),
    };
  } catch {
    return { platform: "glassdoor", jobCount: 0, titles: [], salaryMentions: [], skills: [], companies: [] };
  }
}

export async function scrapeNaukri(career: string): Promise<ScrapedJobData> {
  const query = encodeURIComponent(career.replace(/ /g, "-"));
  const url = `https://www.naukri.com/${query}-jobs`;

  try {
    const { data } = await axios.get(url, {
      headers: HEADERS,
      timeout: 10000,
    });

    const $ = cheerio.load(data);
    const titles: string[] = [];
    const companies: string[] = [];
    const skills: string[] = [];

    $(".jobTupleHeader .title, .row1 .title").each((_, el) => {
      const title = $(el).text().trim();
      if (title) titles.push(title);
    });

    $(".subTitle .companyInfo a, .row2 .companyInfo").each((_, el) => {
      const company = $(el).text().trim();
      if (company) companies.push(company);
    });

    $(".tags .tag, .dotSeprated .ellipsis").each((_, el) => {
      const skill = $(el).text().trim();
      if (skill && skill.length < 40) skills.push(skill);
    });

    const countEl = $(".count, .search-count").text().trim();
    const countMatch = countEl.match(/[\d,]+/);
    const jobCount = countMatch ? parseInt(countMatch[0].replace(/,/g, ""), 10) : titles.length;

    return {
      platform: "naukri",
      jobCount,
      titles: [...new Set(titles)].slice(0, 15),
      salaryMentions: [],
      skills: [...new Set(skills)].slice(0, 20),
      companies: [...new Set(companies)].slice(0, 10),
    };
  } catch {
    return { platform: "naukri", jobCount: 0, titles: [], salaryMentions: [], skills: [], companies: [] };
  }
}
