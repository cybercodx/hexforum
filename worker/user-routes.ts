import { Hono } from "hono";
import type { Context, Next } from 'hono';
import type { ExtendedEnv } from './core-utils';
import { UserEntity, ThreadEntity, PostEntity, VectorIndexEntity, AnalyticsEntity, ModerationEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import { MOCK_BOARDS } from "@shared/mock-data";
import type { Thread, Post, User } from "@shared/types";
import { getDb, insertThread, updateReplyCount, listThreads, getThreadById } from './drizzle/db';
import * as schema from './drizzle/schema';
import { seedDb } from './drizzle/migrate';
import { ilike, desc, eq, asc } from 'drizzle-orm';
import { rateLimiter } from 'hono/rate-limiter';
export function userRoutes(app: Hono<{Bindings: ExtendedEnv;}>) {
  app.use('/api/*', rateLimiter({
    windowMs: 60 * 1000, // 1 minute
    limit: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: 'draft-6',
    keyGenerator: (c: Context) => c.req.header('cf-connecting-ip') || '127.0.0.1',
  }));
  app.use('/api/*', async (c: Context, next: Next) => {
    await Promise.all([
      UserEntity.ensureSeed(c.env),
      ThreadEntity.ensureSeed(c.env),
      PostEntity.ensureSeed(c.env),
      VectorIndexEntity.ensureSeed(c.env),
      AnalyticsEntity.ensureSeed(c.env),
      ModerationEntity.ensureSeed(c.env),
    ]);
    await next();
  });
  app.post('/api/migrate', async (c) => {
    try {
      await seedDb(c.env);
      return ok(c, { success: true, message: "Database seeded successfully." });
    } catch (e: any) {
      console.error("Migration/seeding failed:", e);
      return bad(c, e.message || "An unknown error occurred during migration.");
    }
  });
  app.get('/api/boards', (c) => {
    return ok(c, MOCK_BOARDS);
  });
  app.get('/api/threads', async (c) => {
    const db = getDb(c.env);
    if (db) {
      const page = await listThreads(c.env);
      return ok(c, page);
    }
    const page = await ThreadEntity.list(c.env, null, 20);
    return ok(c, page);
  });
  app.get('/api/threads/:id', async (c) => {
    const id = c.req.param('id');
    const db = getDb(c.env);
    if (db) {
      const thread = await getThreadById(c.env, id);
      if (!thread) return notFound(c, 'thread not found');
      return ok(c, thread);
    }
    const thread = new ThreadEntity(c.env, id);
    if (!(await thread.exists())) return notFound(c, 'thread not found');
    return ok(c, await thread.getState());
  });
  app.post('/api/threads', async (c) => {
    const { title, body, boardId, authorId, tags } = (await c.req.json()) as Partial<Thread & {authorId: string;}>;
    if (!isStr(title) || !isStr(body) || !isStr(boardId) || !isStr(authorId)) {
      return bad(c, 'title, body, boardId, and authorId are required');
    }
    const userEntity = new UserEntity(c.env, authorId);
    if (!(await userEntity.exists())) return bad(c, 'author not found');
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
      replyCount: 0
    };
    const db = getDb(c.env);
    if (db) {
      const newThread = await insertThread(c.env, { ...threadData, authorId: author.id });
      return ok(c, newThread);
    }
    await ThreadEntity.create(c.env, threadData);
    return ok(c, threadData);
  });
  app.get('/api/threads/:threadId/posts', async (c) => {
    const threadId = c.req.param('threadId');
    const db = getDb(c.env);
    if (db) {
      const posts = await db.query.posts.findMany({
        where: eq(schema.posts.threadId, threadId),
        with: { author: true },
        orderBy: [asc(schema.posts.createdTs)]
      });
      const safePosts = posts.map(p => ({ ...p, author: { ...p.author, avatarUrl: p.author.avatarUrl || undefined, reputation: p.author.reputation ?? undefined, badges: p.author.badges ?? undefined } as User }));
      return ok(c, { items: safePosts, next: null });
    }
    const page = await PostEntity.listByThread(c.env, threadId, null, 50);
    return ok(c, page);
  });
  app.post('/api/threads/:threadId/posts', async (c) => {
    const threadId = c.req.param('threadId');
    const { body, authorId } = (await c.req.json()) as {body?: string;authorId?: string;};
    if (!isStr(body) || !isStr(authorId)) {
      return bad(c, 'body and authorId are required');
    }
    const userEntity = new UserEntity(c.env, authorId);
    if (!(await userEntity.exists())) return bad(c, 'author not found');
    const author = await userEntity.getState();
    const postData: Post = {
      id: crypto.randomUUID(),
      threadId,
      body,
      author,
      createdTs: Date.now()
    };
    const db = getDb(c.env);
    if (db) {
      await db.insert(schema.posts).values({ ...postData, authorId: author.id });
      await updateReplyCount(c.env, threadId);
    }
    await PostEntity.createForThread(c.env, postData);
    const thread = new ThreadEntity(c.env, threadId);
    await thread.mutate((s) => ({ ...s, replyCount: s.replyCount + 1, updatedTs: Date.now() }));
    return ok(c, postData);
  });
  app.get('/api/users/:id', async (c) => {
    const id = c.req.param('id');
    const user = new UserEntity(c.env, id);
    if (!(await user.exists())) return notFound(c, 'user not found');
    return ok(c, await user.getState());
  });
  app.post('/api/ai/summarize', async (c) => {
    await new Promise((res) => setTimeout(res, 800));
    return ok(c, {
      summary: "This is a mock AI summary. The discussion covers advanced techniques for bypassing modern security mitigations, focusing on info leaks and side-channels. Key topics include kernel exploitation and C2 infrastructure.",
      tags: ['kernel', 'exploitation', 'c2'],
      sentiment: 'neutral'
    });
  });
  app.get('/api/search', async (c) => {
    const query = c.req.query('q');
    if (!isStr(query)) return bad(c, 'query `q` is required');
    const vectorIndex = new VectorIndexEntity(c.env, 'default');
    const mockQueryEmbedding = [Math.random(), Math.random(), Math.random()];
    const vectorResults = await vectorIndex.nearestNeighbors(mockQueryEmbedding, 5);
    const db = getDb(c.env);
    let lexicalResults: Thread[] = [];
    if (db) {
      const results = await db.query.threads.findMany({
        where: ilike(schema.threads.title, `%${query}%`),
        with: { author: true },
        limit: 10
      });
      lexicalResults = results.map(r => ({ ...r, tags: r.tags || [], pinned: r.pinned ?? false, locked: r.locked ?? false, viewCount: r.viewCount ?? 0, replyCount: r.replyCount ?? 0, author: { ...r.author, avatarUrl: r.author.avatarUrl || undefined, reputation: r.author.reputation ?? undefined, badges: r.author.badges ?? undefined } as User }));
    } else {
      const allThreads = (await ThreadEntity.list(c.env, null, 100)).items;
      lexicalResults = allThreads.filter((t) => t.title.toLowerCase().includes(query.toLowerCase()));
    }
    const combinedResults = [...lexicalResults];
    const lexicalIds = new Set(lexicalResults.map((t) => t.id));
    const allThreads = (await ThreadEntity.list(c.env, null, 100)).items;
    vectorResults.forEach((vr) => {
      if (!lexicalIds.has(vr.id)) {
        const thread = allThreads.find((t) => t.id === vr.id);
        if (thread) combinedResults.push(thread);
      }
    });
    return ok(c, { results: combinedResults });
  });
  app.post('/api/analytics/ingest', async (c) => {
    const event = await c.req.json();
    console.log('[ANALYTICS EVENT]', event);
    await AnalyticsEntity.create(c.env, { id: crypto.randomUUID(), ...event });
    return ok(c, { received: true });
  });
  app.get('/api/analytics/summary', async (c) => {
    const { items } = await AnalyticsEntity.list(c.env, null, 1000);
    return ok(c, { events: items });
  });
  app.post('/api/moderation/flag', async (c) => {
    const { postId, reason } = await c.req.json<{ postId: string, reason: string }>();
    if (!isStr(postId) || !isStr(reason)) return bad(c, 'postId and reason are required');
    const post = new PostEntity(c.env, postId);
    if (!(await post.exists())) return notFound(c, 'post not found');
    const flag = await post.flag(reason);
    return ok(c, flag);
  });
  app.get('/api/moderation/queue', async (c) => {
    const { items } = await ModerationEntity.list(c.env, null, 100);
    return ok(c, { flags: items });
  });
}