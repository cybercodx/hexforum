export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
// User types
export interface User {
  id: string;
  name: string;
  avatarUrl?: string;
  title?: string;
  reputation?: number;
  badges?: string[];
}
// Moderation types
export interface ModerationFlag {
  id: string;
  postId: string;
  reason: string;
  status: 'pending' | 'resolved';
}
// Analytics types
export interface AnalyticsEvent {
  id: string;
  type: 'view' | 'post';
  threadId?: string;
  timestamp: number;
}
// AI types
export interface AIResponse {
  summary: string;
  tags: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
}
// Board types
export interface Board {
  id: string;
  name:string;
  description: string;
  threadCount: number;
  postCount: number;
  latestPost?: {
    threadId: string;
    threadTitle: string;
    author: User;
    timestamp: number;
  }
}
// Post (reply) types
export interface Post {
  id: string;
  threadId: string;
  author: User;
  body: string;
  createdTs: number;
  isBestAnswer?: boolean;
  flag?: ModerationFlag;
}
// Thread types
export interface Thread {
  id: string;
  boardId: string;
  title: string;
  author: User;
  tags: string[];
  createdTs: number;
  updatedTs: number;
  pinned: boolean;
  locked: boolean;
  viewCount: number;
  replyCount: number;
  body?: string; // Included for full thread view
}
export interface ThreadWithPosts extends Thread {
  posts: Post[];
}
export interface ThreadWithAuthor extends Thread {
  author: User;
}
// Vector types
export interface VectorDoc {
  id: string;
  text: string;
  embedding: number[];
  similarity?: number;
}