import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ThreadEntity, PostEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import { MOCK_BOARDS } from "@shared/mock-data";
import type { Thread, Post, User } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // Ensure all entities are seeded on first request
  app.use('/api/*', async (c, next) => {
    await Promise.all([
      UserEntity.ensureSeed(c.env),
      ThreadEntity.ensureSeed(c.env),
      PostEntity.ensureSeed(c.env),
    ]);
    await next();
  });
  // BOARDS
  app.get('/api/boards', (c) => {
    return ok(c, MOCK_BOARDS);
  });
  // THREADS
  app.get('/api/threads', async (c) => {
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await ThreadEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : 10);
    return ok(c, page);
  });
  app.get('/api/threads/:id', async (c) => {
    const id = c.req.param('id');
    const thread = new ThreadEntity(c.env, id);
    if (!await thread.exists()) return notFound(c, 'thread not found');
    return ok(c, await thread.getState());
  });
  app.post('/api/threads', async (c) => {
    const { title, body, boardId, authorId, tags } = (await c.req.json()) as Partial<Thread & { authorId: string }>;
    if (!isStr(title) || !isStr(body) || !isStr(boardId) || !isStr(authorId)) {
      return bad(c, 'title, body, boardId, and authorId are required');
    }
    const user = new UserEntity(c.env, authorId);
    if (!await user.exists()) return bad(c, 'author not found');
    const threadData: Thread = {
      id: crypto.randomUUID(),
      boardId,
      title,
      body,
      author: await user.getState(),
      tags: Array.isArray(tags) ? tags.filter(isStr) : [],
      createdTs: Date.now(),
      updatedTs: Date.now(),
      pinned: false,
      locked: false,
      viewCount: 0,
      replyCount: 0,
    };
    await ThreadEntity.create(c.env, threadData);
    return ok(c, threadData);
  });
  // POSTS (REPLIES)
  app.get('/api/threads/:threadId/posts', async (c) => {
    const threadId = c.req.param('threadId');
    const thread = new ThreadEntity(c.env, threadId);
    if (!await thread.exists()) return notFound(c, 'thread not found');
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await PostEntity.listByThread(c.env, threadId, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : 20);
    return ok(c, page);
  });
  app.post('/api/threads/:threadId/posts', async (c) => {
    const threadId = c.req.param('threadId');
    const { body, authorId } = (await c.req.json()) as { body?: string; authorId?: string };
    if (!isStr(body) || !isStr(authorId)) {
      return bad(c, 'body and authorId are required');
    }
    const thread = new ThreadEntity(c.env, threadId);
    if (!await thread.exists()) return notFound(c, 'thread not found');
    const user = new UserEntity(c.env, authorId);
    if (!await user.exists()) return bad(c, 'author not found');
    const postData: Post = {
      id: crypto.randomUUID(),
      threadId,
      body,
      author: await user.getState(),
      createdTs: Date.now(),
    };
    await PostEntity.create(c.env, postData);
    // Increment reply count on the thread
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
    await new Promise(res => setTimeout(res, 800)); // Simulate network latency
    return ok(c, { summary: "This is a mock AI summary. The discussion covers advanced techniques for bypassing modern security mitigations, focusing on info leaks and side-channels. Key topics include kernel exploitation and C2 infrastructure." });
  });
  app.get('/api/search', async (c) => {
    const query = c.req.query('q');
    if (!isStr(query)) return bad(c, 'query `q` is required');
    await new Promise(res => setTimeout(res, 500)); // Simulate search latency
    const allThreads = (await ThreadEntity.list(c.env, null, 100)).items;
    const results = allThreads.filter(t => t.title.toLowerCase().includes(query.toLowerCase()));
    return ok(c, { results });
  });
  // MOCK ANALYTICS
  app.post('/api/analytics/ingest', async (c) => {
    const event = await c.req.json();
    console.log('[ANALYTICS EVENT]', event); // In a real app, write this to Analytics Engine or a DO
    return ok(c, { received: true });
  });
}