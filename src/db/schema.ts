import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  title: text('title').notNull(),
  categoryLabel: text('category_label').notNull(),
  pillar: text('pillar').notNull(),
  summary: text('summary').notNull(),
  tags: text('tags').notNull(),
  linkLabel: text('link_label').notNull(),
  linkUrl: text('link_url').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  pillar: text('pillar').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('received'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const endorsements = pgTable('endorsements', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(),
  pillar: text('pillar').notNull(),
  quote: text('quote').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  inquiries: many(inquiries),
  endorsements: many(endorsements),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  author: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
}));

export const inquiriesRelations = relations(inquiries, ({ one }) => ({
  author: one(users, {
    fields: [inquiries.userId],
    references: [users.id],
  }),
}));

export const endorsementsRelations = relations(endorsements, ({ one }) => ({
  author: one(users, {
    fields: [endorsements.userId],
    references: [users.id],
  }),
}));
