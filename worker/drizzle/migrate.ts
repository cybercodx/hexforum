// NOTE: Drizzle Kit migrations are typically run from the command line.
// This file is a placeholder for a potential future automated migration system
// that could be triggered from a worker, for example, on first deploy.
// For now, migrations should be generated with `drizzle-kit generate` and
// applied with `wrangler d1 execute`.
// This file can be used to seed data programmatically.
import { getDb } from './db';
import { Env } from '../core-utils';
import * as schema from './schema';
import { MOCK_USERS, MOCK_THREADS, MOCK_POSTS } from '@shared/mock-data';
export async function seedDb(env: Env) {
  const db = getDb(env);
  if (!db) {
    throw new Error("Cannot seed database without D1 binding.");
  }
  console.log("Seeding database...");
  // Check if already seeded
  const userCount = await db.select({ id: schema.users.id }).from(schema.users).limit(1);
  if (userCount.length > 0) {
    console.log("Database already seeded.");
    return;
  }
  await db.insert(schema.users).values(MOCK_USERS).onConflictDoNothing();
  const threadsToInsert = MOCK_THREADS.map(t => ({
    ...t,
    authorId: t.author.id,
    tags: t.tags,
  }));
  await db.insert(schema.threads).values(threadsToInsert).onConflictDoNothing();
  const postsToInsert = MOCK_POSTS.map(p => ({
    ...p,
    authorId: p.author.id,
  }));
  await db.insert(schema.posts).values(postsToInsert).onConflictDoNothing();
  console.log("Database seeding complete.");
}