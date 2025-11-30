import { drizzle } from 'drizzle-orm/d1';
import { ExtendedEnv } from '../core-utils';
import * as schema from './schema';
import { eq, sql } from 'drizzle-orm';
import type { Thread } from '@shared/types';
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
    ...data,
    tags: data.tags || [],
    pinned: data.pinned || false,
    locked: data.locked || false,
    viewCount: data.viewCount || 0,
    replyCount: data.replyCount || 0,
  }).returning();
  const newThread = result[0];
  const author = await db.query.users.findFirst({ where: eq(schema.users.id, newThread.authorId) });
  if (!author) throw new Error('Author not found for new thread');
  return {
    ...newThread,
    tags: newThread.tags || [],
    author: author,
  };
}
export async function getThreadById(env: ExtendedEnv, id: string): Promise<Thread | null> {
    const db = getDb(env);
    if (!db) return null;
    const thread = await db.query.threads.findFirst({
        where: eq(schema.threads.id, id),
        with: { author: true }
    });
    if (!thread) return null;
    return {
        ...thread,
        tags: thread.tags || [],
    };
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