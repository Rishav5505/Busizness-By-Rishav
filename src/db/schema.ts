import { boolean, index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, uuid } from 'drizzle-orm/pg-core';

const created = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

export const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'] as const;
export const enquiryStatus = pgEnum('enquiry_status', STATUSES);

export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: created(),
});

export const sessions = pgTable('sessions', {
  tokenHash: text('token_hash').primaryKey(),
  adminId: integer('admin_id').notNull().references(() => admins.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  business: text('business').notNull(),
  need: text('need').notNull().default(''),
  plan: text('plan').notNull().default(''),
  message: text('message').notNull().default(''),
  status: enquiryStatus('status').notNull().default('new'),
  note: text('note').notNull().default(''),
  createdAt: created(),
}, t => [index('enquiries_status_created').on(t.status, t.createdAt)]);

export const media = pgTable('media', {
  id: uuid('id').primaryKey().defaultRandom(),
  mime: text('mime').notNull(),
  data: text('data').notNull(), // base64, so uploads work on any host without file storage
  createdAt: created(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  kind: text('kind').notNull(),
  summary: text('summary').notNull().default(''),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  color: text('color').notNull().default('#1438d4'),
  liveUrl: text('live_url').notNull().default(''),
  repoUrl: text('repo_url').notNull().default(''),
  image: text('image').notNull().default(''),
  phoneImage: text('phone_image').notNull().default(''),
  isDemo: boolean('is_demo').notNull().default(false),
  published: boolean('published').notNull().default(false),
  sort: integer('sort').notNull().default(100),
  createdAt: created(),
});

export const plans = pgTable('plans', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  price: integer('price').notNull(),
  startsAt: boolean('starts_at').notNull().default(false),
  blurb: text('blurb').notNull().default(''),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  sort: integer('sort').notNull().default(100),
});

export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull().default(''),
});

export const rateLimits = pgTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(1),
  resetAt: timestamp('reset_at', { withTimezone: true }).notNull(),
});

export type Project = typeof projects.$inferSelect;
export type Plan = typeof plans.$inferSelect;
export type Enquiry = typeof enquiries.$inferSelect;
