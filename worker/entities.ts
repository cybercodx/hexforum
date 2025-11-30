import { IndexedEntity } from "./core-utils";
import type { User, Thread, Post } from "@shared/types";
import { MOCK_USERS, MOCK_THREADS, MOCK_POSTS } from "@shared/mock-data";
// USER ENTITY
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "" };
  static seedData = MOCK_USERS;
}
// THREAD ENTITY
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
    replyCount: 0,
  };
  static seedData = MOCK_THREADS;
}
// POST ENTITY
export class PostEntity extends IndexedEntity<Post> {
  static readonly entityName = "post";
  // We index posts per thread for efficient retrieval
  static getIndexName(threadId: string): string {
    return `posts:${threadId}`;
  }
  static readonly initialState: Post = {
    id: "",
    threadId: "",
    author: { id: "", name: "" },
    body: "",
    createdTs: 0,
  };
  static seedData = MOCK_POSTS;
  // Override default static methods to handle dynamic index names
  static async create(env: Env, state: Post): Promise<Post> {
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
  ): Promise<{ items: Post[]; next: string | null }> {
    const idx = new Index<string>(env, this.getIndexName(threadId));
    const { items: ids, next } = await idx.page(cursor, limit);
    const rows = (await Promise.all(ids.map((id) => new this(env, id).getState()))) as Post[];
    return { items: rows.sort((a, b) => a.createdTs - b.createdTs), next };
  }
  static async ensureSeed(env: Env): Promise<void> {
    const threads = MOCK_THREADS;
    for (const thread of threads) {
        const postsForThread = this.seedData.filter(p => p.threadId === thread.id);
        if (postsForThread.length > 0) {
            const idx = new Index<string>(env, this.getIndexName(thread.id));
            const ids = await idx.list();
            if (ids.length === 0) {
                await Promise.all(postsForThread.map(p => new this(env, p.id).save(p)));
                await idx.addBatch(postsForThread.map(p => p.id));
            }
        }
    }
  }
}
// VECTOR INDEX ENTITY (Mock for Phase 1)
// This is a simplified example. In a real app, you'd use a dedicated vector DB.
export type VectorDoc = { id: string; text: string; embedding: number[] };
export class VectorIndexEntity extends IndexedEntity<VectorDoc> {
    static readonly entityName = "vector";
    static readonly indexName = "vectors";
    static readonly initialState: VectorDoc = { id: "", text: "", embedding: [] };
}