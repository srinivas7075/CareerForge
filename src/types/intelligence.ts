export interface SalaryRange {
  min: number;
  max: number;
  median: number;
  currency: string;
}

export interface SalaryByCountry {
  country: string;
  entry: SalaryRange;
  mid: SalaryRange;
  senior: SalaryRange;
}

export interface SalaryData {
  entry: SalaryRange;
  mid: SalaryRange;
  senior: SalaryRange;
  by_country?: SalaryByCountry[];
}

export interface DemandData {
  total_jobs: number;
  trend: "growing" | "stable" | "declining";
  yoy_growth_pct: number;
  platforms: {
    linkedin?: number;
    indeed?: number;
    glassdoor?: number;
    naukri?: number;
  };
}

export interface KeyPerson {
  name: string;
  title: string;
  company: string;
  bio: string;
  image_url?: string;
  social_links?: Record<string, string>;
}

export interface TopCompany {
  name: string;
  logo_url?: string;
  hiring_count?: number;
  avg_salary?: string;
  locations?: string[];
}

export interface CoreSkill {
  name: string;
  frequency_pct: number;
  category: string;
}

export interface GrowthOutlook {
  projection_years: number;
  summary: string;
  ai_reasoning: string;
}

export interface CareerStats {
  career: string;
  salary: SalaryData;
  demand: DemandData;
  key_people: KeyPerson[];
  top_companies: TopCompany[];
  core_skills: CoreSkill[];
  growth_outlook: GrowthOutlook;
  sources: string[];
  scrapedAt: string;
  nextRefreshAt: string;
}
