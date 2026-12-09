export interface YouTubePlaylist {
  title: string;
  url: string;
  channel: string;
  duration?: string;
  difficulty?: string;
}

export interface ResearchPaper {
  title: string;
  url: string;
  authors?: string[];
  year?: number;
  abstract?: string;
}

export interface Book {
  title: string;
  author: string;
  url?: string;
  level?: string;
}

export interface Course {
  title: string;
  platform: string;
  url: string;
  duration?: string;
  cost?: string;
  rating?: number;
}

export interface Community {
  name: string;
  platform: string;
  url: string;
  members?: string;
}

export interface Tool {
  name: string;
  url: string;
  description: string;
  category?: string;
}

export interface Podcast {
  title: string;
  url: string;
  host?: string;
}

export interface Newsletter {
  title: string;
  url: string;
  frequency?: string;
}

export interface ResourceCategories {
  youtube_playlists: YouTubePlaylist[];
  research_papers: ResearchPaper[];
  books: Book[];
  courses: Course[];
  communities: Community[];
  tools: Tool[];
  podcasts: Podcast[];
  newsletters: Newsletter[];
}

export interface CareerResources {
  career: string;
  roadmapId: string;
  categories: ResourceCategories;
  generatedAt: string;
}
