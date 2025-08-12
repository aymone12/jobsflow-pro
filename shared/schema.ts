import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User profiles with job preferences
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  phone: varchar("phone"),
  preferredLanguages: text("preferred_languages").array(),
  preferredCountries: text("preferred_countries").array(),
  preferredJobTitles: text("preferred_job_titles").array(),
  skills: text("skills").array(),
  timezone: varchar("timezone").default('UTC'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// CV storage
export const cvs = pgTable("cvs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  filename: varchar("filename").notNull(),
  fileUrl: varchar("file_url").notNull(),
  parsedData: jsonb("parsed_data"),
  countryFormat: varchar("country_format"),
  language: varchar("language").default('en'),
  score: integer("score"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Job sources for scraping
export const jobSources = pgTable("job_sources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  url: text("url").notNull(),
  sourceType: varchar("source_type").notNull(), // 'job_board', 'company_page'
  isActive: boolean("is_active").default(true),
  lastCrawledAt: timestamp("last_crawled_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Scraped jobs
export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sourceId: varchar("source_id").references(() => jobSources.id),
  title: varchar("title").notNull(),
  company: varchar("company").notNull(),
  location: varchar("location"),
  description: text("description"),
  requirements: text("requirements"),
  contactEmails: text("contact_emails").array(),
  jobUrl: text("job_url"),
  salary: varchar("salary"),
  postedDate: timestamp("posted_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Job matches
export const jobMatches = pgTable("job_matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  jobId: varchar("job_id").references(() => jobs.id).notNull(),
  cvId: varchar("cv_id").references(() => cvs.id),
  score: decimal("score", { precision: 5, scale: 2 }).notNull(),
  matchedKeywords: text("matched_keywords").array(),
  reasons: jsonb("reasons"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Application campaigns
export const campaigns = pgTable("campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  status: varchar("status").notNull().default('draft'), // 'draft', 'running', 'paused', 'completed'
  targetJobIds: text("target_job_ids").array(),
  settings: jsonb("settings"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Email sends
export const emailSends = pgTable("email_sends", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").references(() => campaigns.id),
  jobId: varchar("job_id").references(() => jobs.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  toEmail: varchar("to_email").notNull(),
  subject: varchar("subject").notNull(),
  body: text("body").notNull(),
  motivationLetter: text("motivation_letter"),
  cvUrl: varchar("cv_url"),
  status: varchar("status").notNull().default('pending'), // 'pending', 'sent', 'failed'
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Email tracking events
export const trackingEvents = pgTable("tracking_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sendId: varchar("send_id").references(() => emailSends.id).notNull(),
  eventType: varchar("event_type").notNull(), // 'open', 'click', 'reply', 'bounce'
  eventData: jsonb("event_data"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles),
  cvs: many(cvs),
  jobSources: many(jobSources),
  jobMatches: many(jobMatches),
  campaigns: many(campaigns),
  emailSends: many(emailSends),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

export const cvsRelations = relations(cvs, ({ one, many }) => ({
  user: one(users, {
    fields: [cvs.userId],
    references: [users.id],
  }),
  jobMatches: many(jobMatches),
}));

export const jobSourcesRelations = relations(jobSources, ({ one, many }) => ({
  user: one(users, {
    fields: [jobSources.userId],
    references: [users.id],
  }),
  jobs: many(jobs),
}));

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  source: one(jobSources, {
    fields: [jobs.sourceId],
    references: [jobSources.id],
  }),
  matches: many(jobMatches),
  emailSends: many(emailSends),
}));

export const jobMatchesRelations = relations(jobMatches, ({ one }) => ({
  user: one(users, {
    fields: [jobMatches.userId],
    references: [users.id],
  }),
  job: one(jobs, {
    fields: [jobMatches.jobId],
    references: [jobs.id],
  }),
  cv: one(cvs, {
    fields: [jobMatches.cvId],
    references: [cvs.id],
  }),
}));

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  user: one(users, {
    fields: [campaigns.userId],
    references: [users.id],
  }),
  emailSends: many(emailSends),
}));

export const emailSendsRelations = relations(emailSends, ({ one, many }) => ({
  campaign: one(campaigns, {
    fields: [emailSends.campaignId],
    references: [campaigns.id],
  }),
  job: one(jobs, {
    fields: [emailSends.jobId],
    references: [jobs.id],
  }),
  user: one(users, {
    fields: [emailSends.userId],
    references: [users.id],
  }),
  trackingEvents: many(trackingEvents),
}));

export const trackingEventsRelations = relations(trackingEvents, ({ one }) => ({
  emailSend: one(emailSends, {
    fields: [trackingEvents.sendId],
    references: [emailSends.id],
  }),
}));

// Insert schemas
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCVSchema = createInsertSchema(cvs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertJobSourceSchema = createInsertSchema(jobSources).omit({
  id: true,
  createdAt: true,
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  createdAt: true,
});

export const insertCampaignSchema = createInsertSchema(campaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmailSendSchema = createInsertSchema(emailSends).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type CV = typeof cvs.$inferSelect;
export type InsertCV = z.infer<typeof insertCVSchema>;
export type JobSource = typeof jobSources.$inferSelect;
export type InsertJobSource = z.infer<typeof insertJobSourceSchema>;
export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type JobMatch = typeof jobMatches.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type EmailSend = typeof emailSends.$inferSelect;
export type InsertEmailSend = z.infer<typeof insertEmailSendSchema>;
export type TrackingEvent = typeof trackingEvents.$inferSelect;
