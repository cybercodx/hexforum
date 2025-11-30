import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ThreadEntity, PostEntity, VectorIndexEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import { MOCK_BOARDS } from "@shared/mock-data";
import type { Thread, Post, User } from "@shared/types";
import { getDb } from './drizzle/db';
import * as schema from './drizzle/schema';
import { seedDb } from './drizzle/migrate';
import { ilike, desc, eq } from 'drizzle-orm';
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // Ensure all entities are seeded on first request
  app.use('/api/*', async (c, next) => {
    await Promise.all([
      UserEntity.ensureSeed(c.env),
      ThreadEntity.ensureSeed(c.env),
      PostEntity.ensureSeed(c.env),
      VectorIndexEntity.ensureSeed(c.env),
    ]);
    await next();
  });
  // D1 MIGRATION & SEEDING (for setup)
  app.post('/api/migrate', async (c) => {
    try {
      await seedDb(c.env);
      return ok(c, { success: true, message: "Database seeded successfully." });
    } catch (e: any) {
      console.error("Migration/seeding failed:", e);
      return bad(c, e.message || "An unknown error occurred during migration.");
    }
  });
  // BOARDS
  app.get('/api/boards', (c) => {
    return ok(c, MOCK_BOARDS);
  });
  // THREADS
  app.get('/api/threads', async (c) => {
    const db = getDb(c.env);
    if (db) {
      const threads = await db.query.threads.findMany({
        with: { author: true },
        orderBy: [desc(schema.threads.updatedTs)],
        limit: 20,
      });
      return ok(c, { items: threads, next: null });
    }
    // Fallback to DO
    const page = await ThreadEntity.list(c.env, null, 20);
    return ok(c, page);
  });
  app.get('/api/threads/:id', async (c) => {
    const id = c.req.param('id');
    const db = getDb(c.env);
    if (db) {
      const thread = await db.query.threads.findFirst({
        where: eq(schema.threads.id, id),
        with: { author: true },
      });
      if (thread) return ok(c, thread);
      return notFound(c, 'thread not found');
    }
    // Fallback to DO
    const thread = new ThreadEntity(c.env, id);
    if (!await thread.exists()) return notFound(c, 'thread not found');
    return ok(c, await thread.getState());
  });
  app.post('/api/threads', async (c) => {
    const { title, body, boardId, authorId, tags } = (await c.req.json()) as Partial<Thread & { authorId: string }>;
    if (!isStr(title) || !isStr(body) || !isStr(boardId) || !isStr(authorId)) {
      return bad(c, 'title, body, boardId, and authorId are required');
    }
    const userEntity = new UserEntity(c.env, authorId);
    if (!await userEntity.exists()) return bad(c, 'author not found');
    const author = await userEntity.getState();
    const threadData: Thread = {
      id: crypto.randomUUID(),
      boardId,
      title,
      body,
      author,
      tags: Array.isArray(tags) ? tags.filter(isStr) : [],
      createdTs: Date.now(),
      updatedTs: Date.now(),
      pinned: false,
      locked: false,
      viewCount: 0,
      replyCount: 0,
    };
    const db = getDb(c.env);
    if (db) {
      await db.insert(schema.threads).values({ ...threadData, authorId: author.id });
    }
    // Always write to DO for indexing/caching
    await ThreadEntity.create(c.env, threadData);
    return ok(c, threadData);
  });
  // POSTS (REPLIES)
  app.get('/api/threads/:threadId/posts', async (c) => {
    const threadId = c.req.param('threadId');
    const db = getDb(c.env);
    if (db) {
        const posts = await db.query.posts.findMany({
            where: eq(schema.posts.threadId, threadId),
            with: { author: true },
            orderBy: [schema.posts.createdTs],
        });
        return ok(c, { items: posts, next: null });
    }
    // Fallback to DO
    const page = await PostEntity.listByThread(c.env, threadId, null, 50);
    return ok(c, page);
  });
  app.post('/api/threads/:threadId/posts', async (c) => {
    const threadId = c.req.param('threadId');
    const { body, authorId } = (await c.req.json()) as { body?: string; authorId?: string };
    if (!isStr(body) || !isStr(authorId)) {
      return bad(c, 'body and authorId are required');
    }
    const userEntity = new UserEntity(c.env, authorId);
    if (!await userEntity.exists()) return bad(c, 'author not found');
    const author = await userEntity.getState();
    const postData: Post = {
      id: crypto.randomUUID(),
      threadId,
      body,
      author,
      createdTs: Date.now(),
    };
    const db = getDb(c.env);
    if (db) {
        await db.insert(schema.posts).values({ ...postData, authorId: author.id });
        await db.update(schema.threads)
            .set({ replyCount: sql`${schema.threads.replyCount} + 1`, updatedTs: Date.now() })
            .where(eq(schema.threads.id, threadId));
    }
    await PostEntity.createForThread(c.env, postData);
    const thread = new ThreadEntity(c.env, threadId);
    await thread.mutate(s => ({ ...s, replyCount: s.replyCount + 1, updatedTs: Date.now() }));
    return ok(c, postData);
  });
  // USERS
  app.get('/api/users/:id', async (c) => {
    const id = c.req.param('id');
    const user = new UserEntity(c.env, id);
    if (!await user.exists()) return notFound(c, 'user not found');
    return ok(c, await user.getState());
  });
  // MOCK AI & SEARCH
  app.post('/api/ai/summarize', async (c) => {
    await new Promise(res => setTimeout(res, 800));
    return ok(c, { summary: "This is a mock AI summary. The discussion covers advanced techniques for bypassing modern security mitigations, focusing on info leaks and side-channels. Key topics include kernel exploitation and C2 infrastructure." });
  });
  app.get('/api/search', async (c) => {
    const query = c.req.query('q');
    if (!isStr(query)) return bad(c, 'query `q` is required');
    // Vector search part
    const vectorIndex = new VectorIndexEntity(c.env, 'default'); // ID doesn't matter for this singleton-like entity
    const mockQueryEmbedding = [Math.random(), Math.random(), Math.random()];
    const vectorResults = await vectorIndex.nearestNeighbors(mockQueryEmbedding, 5);
    const vectorThreadIds = new Set(vectorResults.map(r => r.id));
    // Lexical search part
    const db = getDb(c.env);
    let lexicalResults: Thread[] = [];
    if (db) {
        lexicalResults = await db.query.threads.findMany({
            where: ilike(schema.threads.title, `%${query}%`),
            with: { author: true },
            limit: 10,
        });
    } else {
        const allThreads = (await ThreadEntity.list(c.env, null, 100)).items;
        lexicalResults = allThreads.filter(t => t.title.toLowerCase().includes(query.toLowerCase()));
    }
    // Merge and de-duplicate results
    const combinedResults = [...lexicalResults];
    const lexicalIds = new Set(lexicalResults.map(t => t.id));
    const allThreads = (await ThreadEntity.list(c.env, null, 100)).items;
    vectorResults.forEach(vr => {
        if (!lexicalIds.has(vr.id)) {
            const thread = allThreads.find(t => t.id === vr.id);
            if (thread) combinedResults.push(thread);
        }
    });
    return ok(c, { results: combinedResults });
  });
  // MOCK ANALYTICS
  app.post('/api/analytics/ingest', async (c) => {
    const event = await c.req.json();
    console.log('[ANALYTICS EVENT]', event);
    return ok(c, { received: true });
  });
}