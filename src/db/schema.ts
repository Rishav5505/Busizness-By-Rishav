import { sql } from 'drizzle-orm';
import { boolean, date, index, integer, jsonb, pgEnum, pgTable, primaryKey, serial, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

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

export const ENQUIRY_TYPES = ['message', 'project', 'career'] as const;
export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  type: text('type').$type<(typeof ENQUIRY_TYPES)[number]>().notNull().default('project'),
  name: text('name').notNull(),
  email: text('email').notNull().default(''),
  phone: text('phone').notNull().default(''),
  business: text('business').notNull().default(''),
  budget: text('budget').notNull().default(''),
  timeline: text('timeline').notNull().default(''),
  link: text('link').notNull().default(''),
  need: text('need').notNull().default(''),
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
  challenge: text('challenge').notNull().default(''),
  approach: text('approach').notNull().default(''),
  stack: jsonb('stack').$type<string[]>().notNull().default([]),
  color: text('color').notNull().default('#3d6bff'),
  liveUrl: text('live_url').notNull().default(''),
  repoUrl: text('repo_url').notNull().default(''),
  image: text('image').notNull().default(''),
  phoneImage: text('phone_image').notNull().default(''),
  isDemo: boolean('is_demo').notNull().default(false),
  published: boolean('published').notNull().default(false),
  sort: integer('sort').notNull().default(100),
  createdAt: created(),
});

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  excerpt: text('excerpt').notNull().default(''),
  topic: text('topic').notNull().default(''),
  body: text('body').notNull().default(''), // Markdown
  published: boolean('published').notNull().default(false),
  publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const meetings = pgTable('meetings', {
  id: serial('id').primaryKey(),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  topic: text('topic').notNull().default(''),
  timezone: text('timezone').notNull().default(''),
  cancelled: boolean('cancelled').notNull().default(false),
  createdAt: created(),
}, t => [uniqueIndex('meetings_one_per_slot').on(t.startsAt).where(sql`not cancelled`)]); // the database itself refuses a double booking

export const subscribers = pgTable('subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  token: uuid('token').notNull().defaultRandom().unique(),
  confirmed: boolean('confirmed').notNull().default(false),
  createdAt: created(),
});

/** A private page for one client. Whoever has the link can open it. */
export const rooms = pgTable('rooms', {
  id: serial('id').primaryKey(),
  token: text('token').notNull().unique(),
  title: text('title').notNull(),
  client: text('client').notNull(),
  email: text('email').notNull().default(''),
  summary: text('summary').notNull().default(''),
  stage: integer('stage').notNull().default(0), // position in STEPS, src/content/rooms.ts
  nextStep: text('next_step').notNull().default(''),
  due: date('due'),
  previewUrl: text('preview_url').notNull().default(''),
  open: boolean('open').notNull().default(true),
  createdAt: created(),
});
export const roomPosts = pgTable('room_posts', {
  id: serial('id').primaryKey(),
  roomId: integer('room_id').notNull().references(() => rooms.id, { onDelete: 'cascade' }),
  fromClient: boolean('from_client').notNull().default(false),
  body: text('body').notNull(),
  createdAt: created(),
}, t => [index('room_posts_room').on(t.roomId, t.createdAt)]);

export const QUOTE_STATUSES = ['draft', 'sent', 'accepted', 'declined'] as const;
export type QuoteLine = { name: string; cents: number };
export const quotes = pgTable('quotes', {
  id: serial('id').primaryKey(),
  token: text('token').notNull().unique(),
  roomId: integer('room_id').notNull().references(() => rooms.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  currency: text('currency').notNull().default('INR'),
  lines: jsonb('lines').$type<QuoteLine[]>().notNull().default([]),
  taxPercent: integer('tax_percent').notNull().default(0),
  note: text('note').notNull().default(''),
  validUntil: date('valid_until'),
  status: text('status').$type<(typeof QUOTE_STATUSES)[number]>().notNull().default('draft'),
  answeredBy: text('answered_by').notNull().default(''),
  answeredAt: timestamp('answered_at', { withTimezone: true }),
  createdAt: created(),
}, t => [index('quotes_room').on(t.roomId)]);

/** Written by the client in their own room. Shown on the site only after an admin approves it. */
export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  roomId: integer('room_id').notNull().unique().references(() => rooms.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  role: text('role').notNull().default(''),
  quote: text('quote').notNull(),
  approved: boolean('approved').notNull().default(false),
  createdAt: created(),
});

/** Page views per day. Nothing about the visitor is stored. */
export const views = pgTable('views', {
  day: date('day').notNull(),
  path: text('path').notNull(),
  n: integer('n').notNull().default(1),
}, t => [primaryKey({ columns: [t.day, t.path] })]);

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
export type Enquiry = typeof enquiries.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Meeting = typeof meetings.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type RoomPost = typeof roomPosts.$inferSelect;
export type Quote = typeof quotes.$inferSelect;
export type Review = typeof reviews.$inferSelect;
