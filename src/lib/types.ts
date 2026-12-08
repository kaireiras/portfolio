export interface HeaderLinkItem {
  label: string;
  url: string;
  visible: boolean;
}

export interface PortfolioProfile {
  heroTitle: string;
  heroSubtitle: string;
  email: string;
  avatarUrl: string;
  watermark1: string;
  watermark2: string;
  watermark3: string;
}

export interface WorkItem {
  role: string;
  period: string;
  visible: boolean;
}

export type PreviewType = 'iframe' | 'image' | 'placeholder';

export interface ProjectItem {
  title: string;
  date: string;
  briefing: string;
  previewType: PreviewType;
  mediaUrl: string;
  websiteUrl: string;
}

export interface TechStackItem {
  category: string;
  items: string;
}

export type BlogCategory = 'blogs' | 'research';

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  tag: string;
  category?: BlogCategory;
  summary: string;
  content: string[];
  visible: boolean;
}

export interface PortfolioData {
  headerLinks: HeaderLinkItem[];
  profile: PortfolioProfile;
  work: WorkItem[];
  projects: ProjectItem[];
  techStack: TechStackItem[];
  blogs: BlogPost[];
}
