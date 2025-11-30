import { sqliteTable, text, integer, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  avatarUrl: text('avatar_url'),
  title: text('title'),
  reputation: integer('reputation').default(0),
  badges: text('badges', { mode: 'json' }).$type<string[]>().default('[]'),
}, (users) => ({
  nameIdx: uniqueIndex('name_idx').on(users.name),
}));
export const threads = sqliteTable('threads', {
  id: text('id').primaryKey(),
  boardId: text('board_id').notNull(),
  title: text('title').notNull(),
  authorId: text('author_id').notNull().references(() => users.id),
  tags: text('tags', { mode: 'json' }).$type<string[]>(),
  createdTs: integer('created_ts').notNull(),
  updatedTs: integer('updated_ts').notNull(),
  pinned: integer('pinned', { mode: 'boolean' }).default(false).notNull(),
  locked: integer('locked', { mode: 'boolean' }).default(false).notNull(),
  viewCount: integer('view_count').default(0).notNull(),
  replyCount: integer('reply_count').default(0).notNull(),
  body: text('body'),
});
export const posts = sqliteTable('posts', {
  id: text('id').primaryKey(),
  threadId: text('thread_id').notNull().references(() => threads.id),
  authorId: text('author_id').notNull().references(() => users.id),
  body: text('body').notNull(),
  createdTs: integer('created_ts').notNull(),
  isBestAnswer: integer('is_best_answer', { mode: 'boolean' }).default(false).notNull(),
});
export const usersRelations = relations(users, () => ({}));
export const threadsRelations = relations(threads, ({ one }) => ({
  author: one(users, {
    fields: [threads.authorId],
    references: [users.id],
  }),
}));
export const postsRelations = relations(posts, ({ one }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  thread: one(threads, {
    fields: [posts.threadId],
    references: [threads.id],
  }),
}));