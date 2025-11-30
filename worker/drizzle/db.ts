import { drizzle } from 'drizzle-orm/d1';
import { Env } from '../core-utils';
import * as schema from './schema';
export function getDb(env: Env) {
  if (!env.DB) {
    // This is a fallback for local development or environments without D1.
    // In a real production scenario, you'd want to handle this more gracefully.
    console.warn("D1 database binding not found. Using mock/in-memory logic.");
    return null;
  }
  return drizzle(env.DB, { schema });
}