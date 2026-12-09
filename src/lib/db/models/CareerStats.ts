import mongoose, { Schema, type Document } from "mongoose";

export interface ICareerStats extends Document {
  career: string;
  salary: {
    entry: { min: number; max: number; median: number; currency: string };
    mid: { min: number; max: number; median: number; currency: string };
    senior: { min: number; max: number; median: number; currency: string };
    by_country?: Array<{
      country: string;
      entry: { min: number; max: number; median: number };
      mid: { min: number; max: number; median: number };
      senior: { min: number; max: number; median: number };
    }>;
  };
  demand: {
    total_jobs: number;
    trend: string;
    yoy_growth_pct: number;
    platforms: { linkedin?: number; indeed?: number; glassdoor?: number; naukri?: number };
  };
  key_people: Array<{
    name: string;
    title: string;
    company: string;
    bio: string;
    image_url?: string;
    social_links?: Record<string, string>;
  }>;
  top_companies: Array<{
    name: string;
    logo_url?: string;
    hiring_count?: number;
    avg_salary?: string;
    locations?: string[];
  }>;
  core_skills: Array<{ name: string; frequency_pct: number; category: string }>;
  growth_outlook: {
    projection_years: number;
    summary: string;
    ai_reasoning: string;
  };
  sources: string[];
  scrapedAt: Date;
  nextRefreshAt: Date;
}

const SalaryRangeSchema = new Schema(
  { min: Number, max: Number, median: Number, currency: { type: String, default: "USD" } },
  { _id: false }
);

const CareerStatsSchema = new Schema(
  {
    career: { type: String, required: true, unique: true, lowercase: true, index: true },
    salary: {
      entry: { type: SalaryRangeSchema },
      mid: { type: SalaryRangeSchema },
      senior: { type: SalaryRangeSchema },
      by_country: [
        {
          country: String,
          entry: { type: SalaryRangeSchema },
          mid: { type: SalaryRangeSchema },
          senior: { type: SalaryRangeSchema },
        },
      ],
    },
    demand: {
      total_jobs: Number,
      trend: { type: String, enum: ["growing", "stable", "declining"] },
      yoy_growth_pct: Number,
      platforms: {
        linkedin: Number,
        indeed: Number,
        glassdoor: Number,
        naukri: Number,
      },
    },
    key_people: [
      {
        name: String,
        title: String,
        company: String,
        bio: String,
        image_url: String,
        social_links: { type: Schema.Types.Mixed },
      },
    ],
    top_companies: [
      {
        name: String,
        logo_url: String,
        hiring_count: Number,
        avg_salary: String,
        locations: [String],
      },
    ],
    core_skills: [{ name: String, frequency_pct: Number, category: String }],
    growth_outlook: {
      projection_years: { type: Number, default: 5 },
      summary: String,
      ai_reasoning: String,
    },
    sources: [String],
    scrapedAt: { type: Date, default: Date.now },
    nextRefreshAt: { type: Date },
  },
  { timestamps: true }
);

export const CareerStats =
  mongoose.models.CareerStats ||
  mongoose.model<ICareerStats>("CareerStats", CareerStatsSchema);
