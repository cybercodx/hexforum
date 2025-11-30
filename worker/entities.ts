import { IndexedEntity, Index, Env } from "./core-utils";
import type { User, Thread, Post, VectorDoc, ModerationFlag, AnalyticsEvent } from "@shared/types";
import { MOCK_USERS, MOCK_THREADS, MOCK_POSTS, MOCK_FLAGS, MOCK_ANALYTICS } from "@shared/mock-data";
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "" };
  static seedData = MOCK_USERS;
  async updateReputation(delta: number): Promise<void> {
    await this.mutate(s => ({...s, reputation: (s.reputation || 0) + delta }));
  }
}
export class ThreadEntity extends IndexedEntity<Thread> {
  static readonly entityName = "thread";
  static readonly indexName = "threads";
  static readonly initialState: Thread = {
    id: "",
    boardId: "",
    title: "",
    author: { id: "", name: "" },
    tags: [],
    createdTs: 0,
    updatedTs: 0,
    pinned: false,
    locked: false,
    viewCount: 0,
    replyCount: 0
  };
  static seedData = MOCK_THREADS;
}
export class PostEntity extends IndexedEntity<Post> {
  static readonly entityName = "post";
  static getIndexName(threadId: string): string {
    return `posts:${threadId}`;
  }
  static readonly initialState: Post = {
    id: "",
    threadId: "",
    author: { id: "", name: "" },
    body: "",
    createdTs: 0
  };
  static seedData = MOCK_POSTS;
  async flag(reason: string): Promise<ModerationFlag> {
    const flag: ModerationFlag = { id: crypto.randomUUID(), postId: this.id, reason, status: 'pending' as const };
    await ModerationEntity.create(this.env, flag);
    return flag;
  }
  static async createForThread(env: Env, state: Post): Promise<Post> {
    const id = state.id;
    const inst = new this(env, id);
    await inst.save(state);
    const idx = new Index<string>(env, this.getIndexName(state.threadId));
    await idx.add(id);
    return state;
  }
  static async listByThread(
    env: Env,
    threadId: string,
    cursor?: string | null,
    limit?: number
  ): Promise<{ items: Post[]; next: string | null; }> {
    const idx = new Index<string>(env, this.getIndexName(threadId));
    const { items: ids, next } = await idx.page(cursor, limit);
    const rows = (await Promise.all(ids.map((id) => new this(env, id).getState()))) as Post[];
    return { items: rows.sort((a, b) => a.createdTs - b.createdTs), next };
  }
  static async ensureSeed(env: Env): Promise<void> {
    const threads = MOCK_THREADS;
    for (const thread of threads) {
      const postsForThread = this.seedData.filter((p) => p.threadId === thread.id);
      if (postsForThread.length > 0) {
        const idx = new Index<string>(env, this.getIndexName(thread.id));
        const ids = await idx.list();
        if (ids.length === 0) {
          await Promise.all(postsForThread.map((p) => new this(env, p.id).save(p)));
          await idx.addBatch(postsForThread.map((p) => p.id));
        }
      }
    }
  }
}
export class ModerationEntity extends IndexedEntity<ModerationFlag> {
    static readonly entityName = "moderation";
    static readonly indexName = "moderation_flags";
    static readonly initialState: ModerationFlag = { id: "", postId: "", reason: "", status: "pending" };
    static seedData = MOCK_FLAGS;
}
export class AnalyticsEntity extends IndexedEntity<AnalyticsEvent> {
    static readonly entityName = "analytics";
    static readonly indexName = "analytics_events";
    static readonly initialState: AnalyticsEvent = { id: "", type: "view", timestamp: 0 };
    static seedData = MOCK_ANALYTICS;
}
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
export class VectorIndexEntity extends IndexedEntity<VectorDoc> {
  static readonly entityName = "vector";
  static readonly indexName = "vectors";
  static readonly initialState: VectorDoc = { id: "", text: "", embedding: [] };
  static seedData = MOCK_THREADS.map(t => ({
    id: t.id,
    text: t.title,
    embedding: [Math.random(), Math.random(), Math.random()]
  }));
  async nearestNeighbors(queryEmbedding: number[], k: number): Promise<VectorDoc[]> {
    const allDocs = await VectorIndexEntity.list(this.env, null, 1000); // Fetch all docs
    const scoredDocs = allDocs.items.map(doc => ({
      ...doc,
      similarity: cosineSimilarity(queryEmbedding, doc.embedding)
    }));
    scoredDocs.sort((a, b) => b.similarity - a.similarity);
    return scoredDocs.slice(0, k);
  }
  async classify(text: string): Promise<string[]> {
    const keywords: Record<string, string[]> = {
      linux: ['kernel', 'aslr', 'linux'],
      c2: ['c2', 'cloudflare', 'red-team'],
      exploitation: ['exploit', 'vulnerability', 'bypass'],
    };
    const foundTags = new Set<string>();
    const lowerText = text.toLowerCase();
    for (const tag in keywords) {
      if (keywords[tag].some(k => lowerText.includes(k))) {
        foundTags.add(tag);
      }
    }
    return Array.from(foundTags);
  }
}