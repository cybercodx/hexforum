import { drizzle } from 'drizzle-orm/d1';
import { ExtendedEnv } from '../core-utils';
import * as schema from './schema';
import { eq, sql, desc } from 'drizzle-orm';
import type { Thread, User } from '@shared/types';
export function getDb(env: ExtendedEnv) {
  if (!env.DB) {
    console.warn("D1 database binding not found. Using mock/in-memory logic.");
    return null;
  }
  return drizzle(env.DB, { schema });
}
export async function insertThread(env: ExtendedEnv, data: Omit<Thread, 'author'> & { authorId: string }): Promise<Thread> {
  const db = getDb(env);
  if (!db) throw new Error('DB unavailable');
  const result = await db.insert(schema.threads).values({
    id: data.id,
    boardId: data.boardId,
    title: data.title,
    authorId: data.authorId,
    tags: data.tags || [],
    body: data.body,
    createdTs: data.createdTs,
    updatedTs: data.updatedTs,
    pinned: data.pinned ?? false,
    locked: data.locked ?? false,
    viewCount: data.viewCount ?? 0,
    replyCount: data.replyCount ?? 0,
  }).returning();
  if (result.length === 0) throw new Error('Insert failed');
  const newThread = result[0];
  const author = await db.query.users.findFirst({ where: eq(schema.users.id, newThread.authorId) });
  if (!author) throw new Error('Author not found');
  const safeAuthor: User = {
    ...author,
    avatarUrl: author.avatarUrl || undefined,
    reputation: author.reputation ?? undefined,
    badges: author.badges ?? undefined,
  };
  return {
    ...newThread,
    tags: newThread.tags || [],
    author: safeAuthor,
  };
}
export async function getThreadById(env: ExtendedEnv, id: string): Promise<Thread | null> {
    const db = getDb(env);
    if (!db) return null;
    const thread = await db.query.threads.findFirst({
        where: eq(schema.threads.id, id),
        with: { author: true }
    });
    if (!thread || !thread.author) return null;
    const safeAuthor: User = {
        ...thread.author,
        avatarUrl: thread.author.avatarUrl || undefined,
        reputation: thread.author.reputation ?? undefined,
        badges: thread.author.badges ?? undefined,
    };
    return {
        ...thread,
        tags: thread.tags || [],
        pinned: thread.pinned ?? false,
        locked: thread.locked ?? false,
        viewCount: thread.viewCount ?? 0,
        replyCount: thread.replyCount ?? 0,
        author: safeAuthor,
    };
}
export async function listThreads(env: ExtendedEnv): Promise<{ items: Thread[]; next: string | null }> {
    const db = getDb(env);
    if (!db) return { items: [], next: null };
    const threads = await db.query.threads.findMany({
        with: { author: true },
        orderBy: [desc(schema.threads.updatedTs)],
        limit: 20
    });
    const safeThreads = threads.map(t => {
        const safeAuthor: User = {
            ...t.author,
            avatarUrl: t.author.avatarUrl || undefined,
            reputation: t.author.reputation ?? undefined,
            badges: t.author.badges ?? undefined,
        };
        return {
            ...t,
            tags: t.tags || [],
            pinned: t.pinned ?? false,
            locked: t.locked ?? false,
            viewCount: t.viewCount ?? 0,
            replyCount: t.replyCount ?? 0,
            author: safeAuthor,
        };
    });
    return { items: safeThreads, next: null };
}
export async function updateReplyCount(env: ExtendedEnv, threadId: string): Promise<void> {
    const db = getDb(env);
    if (!db) return;
    await db.update(schema.threads)
      .set({
        replyCount: sql`${schema.threads.replyCount} + 1`,
        updatedTs: Date.now()
      })
      .where(eq(schema.threads.id, threadId));
}