import mongoose, { Schema, type Document } from "mongoose";

const YouTubePlaylistSchema = new Schema(
  { title: String, url: String, channel: String, duration: String, difficulty: String },
  { _id: false }
);

const ResearchPaperSchema = new Schema(
  { title: String, url: String, authors: [String], year: Number, abstract: String },
  { _id: false }
);

const BookSchema = new Schema(
  { title: String, author: String, url: String, level: String },
  { _id: false }
);

const CourseSchema = new Schema(
  { title: String, platform: String, url: String, duration: String, cost: String, rating: Number },
  { _id: false }
);

const CommunitySchema = new Schema(
  { name: String, platform: String, url: String, members: String },
  { _id: false }
);

const ToolSchema = new Schema(
  { name: String, url: String, description: String, category: String },
  { _id: false }
);

const PodcastSchema = new Schema(
  { title: String, url: String, host: String },
  { _id: false }
);

const NewsletterSchema = new Schema(
  { title: String, url: String, frequency: String },
  { _id: false }
);

export interface IResource extends Document {
  userId: string;
  roadmapId: string;
  career: string;
  categories: {
    youtube_playlists: (typeof YouTubePlaylistSchema)[];
    research_papers: (typeof ResearchPaperSchema)[];
    books: (typeof BookSchema)[];
    courses: (typeof CourseSchema)[];
    communities: (typeof CommunitySchema)[];
    tools: (typeof ToolSchema)[];
    podcasts: (typeof PodcastSchema)[];
    newsletters: (typeof NewsletterSchema)[];
  };
  generatedAt: Date;
  updatedAt: Date;
}

const ResourceSchema = new Schema(
  {
    userId: { type: String, required: true },
    roadmapId: { type: String, required: true },
    career: { type: String, required: true },
    categories: {
      youtube_playlists: { type: [YouTubePlaylistSchema], default: [] },
      research_papers: { type: [ResearchPaperSchema], default: [] },
      books: { type: [BookSchema], default: [] },
      courses: { type: [CourseSchema], default: [] },
      communities: { type: [CommunitySchema], default: [] },
      tools: { type: [ToolSchema], default: [] },
      podcasts: { type: [PodcastSchema], default: [] },
      newsletters: { type: [NewsletterSchema], default: [] },
    },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

ResourceSchema.index({ userId: 1, roadmapId: 1 });

export const Resource =
  mongoose.models.Resource || mongoose.model<IResource>("Resource", ResourceSchema);
