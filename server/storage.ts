import {
  users,
  userProfiles,
  cvs,
  jobSources,
  jobs,
  jobMatches,
  campaigns,
  emailSends,
  trackingEvents,
  type User,
  type UpsertUser,
  type UserProfile,
  type InsertUserProfile,
  type CV,
  type InsertCV,
  type JobSource,
  type InsertJobSource,
  type Job,
  type InsertJob,
  type JobMatch,
  type Campaign,
  type InsertCampaign,
  type EmailSend,
  type InsertEmailSend,
  type TrackingEvent,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User profile operations
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile>;
  
  // CV operations
  getUserCVs(userId: string): Promise<CV[]>;
  getCV(id: string): Promise<CV | undefined>;
  createCV(cv: InsertCV): Promise<CV>;
  updateCV(id: string, cv: Partial<InsertCV>): Promise<CV>;
  deleteCV(id: string): Promise<void>;
  
  // Job source operations
  getUserJobSources(userId: string): Promise<JobSource[]>;
  createJobSource(source: InsertJobSource): Promise<JobSource>;
  updateJobSource(id: string, source: Partial<InsertJobSource>): Promise<JobSource>;
  
  // Job operations
  getJobs(limit?: number): Promise<Job[]>;
  getJobsBySource(sourceId: string): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  
  // Job matching operations
  getUserJobMatches(userId: string, limit?: number): Promise<(JobMatch & { job: Job | null })[]>;
  createJobMatch(match: Omit<JobMatch, 'id' | 'createdAt'>): Promise<JobMatch>;
  
  // Campaign operations
  getUserCampaigns(userId: string): Promise<Campaign[]>;
  getCampaign(id: string): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: string, campaign: Partial<InsertCampaign>): Promise<Campaign>;
  
  // Email operations
  createEmailSend(emailSend: InsertEmailSend): Promise<EmailSend>;
  getEmailSends(campaignId?: string): Promise<EmailSend[]>;
  updateEmailSend(id: string, emailSend: Partial<EmailSend>): Promise<EmailSend>;
  
  // Tracking operations
  createTrackingEvent(event: Omit<TrackingEvent, 'id' | 'timestamp'>): Promise<TrackingEvent>;
  
  // Analytics operations
  getUserStats(userId: string): Promise<{
    sentCount: number;
    openRate: number;
    replyRate: number;
    matchCount: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // User profile operations
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db
      .insert(userProfiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile> {
    const [updatedProfile] = await db
      .update(userProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updatedProfile;
  }

  // CV operations
  async getUserCVs(userId: string): Promise<CV[]> {
    return await db
      .select()
      .from(cvs)
      .where(and(eq(cvs.userId, userId), eq(cvs.isActive, true)))
      .orderBy(desc(cvs.createdAt));
  }

  async getCV(id: string): Promise<CV | undefined> {
    const [cv] = await db.select().from(cvs).where(eq(cvs.id, id));
    return cv;
  }

  async createCV(cv: InsertCV): Promise<CV> {
    const [newCV] = await db.insert(cvs).values(cv).returning();
    return newCV;
  }

  async updateCV(id: string, cv: Partial<InsertCV>): Promise<CV> {
    const [updatedCV] = await db
      .update(cvs)
      .set({ ...cv, updatedAt: new Date() })
      .where(eq(cvs.id, id))
      .returning();
    return updatedCV;
  }

  async deleteCV(id: string): Promise<void> {
    await db.update(cvs).set({ isActive: false }).where(eq(cvs.id, id));
  }

  // Job source operations
  async getUserJobSources(userId: string): Promise<JobSource[]> {
    return await db
      .select()
      .from(jobSources)
      .where(and(eq(jobSources.userId, userId), eq(jobSources.isActive, true)))
      .orderBy(desc(jobSources.createdAt));
  }

  async createJobSource(source: InsertJobSource): Promise<JobSource> {
    const [newSource] = await db.insert(jobSources).values(source).returning();
    return newSource;
  }

  async updateJobSource(id: string, source: Partial<InsertJobSource>): Promise<JobSource> {
    const [updatedSource] = await db
      .update(jobSources)
      .set(source)
      .where(eq(jobSources.id, id))
      .returning();
    return updatedSource;
  }

  // Job operations
  async getJobs(limit: number = 50): Promise<Job[]> {
    return await db
      .select()
      .from(jobs)
      .orderBy(desc(jobs.createdAt))
      .limit(limit);
  }

  async getJobsBySource(sourceId: string): Promise<Job[]> {
    return await db
      .select()
      .from(jobs)
      .where(eq(jobs.sourceId, sourceId))
      .orderBy(desc(jobs.createdAt));
  }

  async createJob(job: InsertJob): Promise<Job> {
    const [newJob] = await db.insert(jobs).values(job).returning();
    return newJob;
  }

  // Job matching operations
  async getUserJobMatches(userId: string, limit: number = 20): Promise<(JobMatch & { job: Job | null })[]> {
    const results = await db
      .select()
      .from(jobMatches)
      .leftJoin(jobs, eq(jobMatches.jobId, jobs.id))
      .where(eq(jobMatches.userId, userId))
      .orderBy(desc(jobMatches.createdAt))
      .limit(limit);

    return results.map(result => ({
      ...result.job_matches,
      job: result.jobs
    }));
  }

  async createJobMatch(match: Omit<JobMatch, 'id' | 'createdAt'>): Promise<JobMatch> {
    const [newMatch] = await db.insert(jobMatches).values(match).returning();
    return newMatch;
  }

  // Campaign operations
  async getUserCampaigns(userId: string): Promise<Campaign[]> {
    return await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.userId, userId))
      .orderBy(desc(campaigns.createdAt));
  }

  async getCampaign(id: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign;
  }

  async createCampaign(campaign: InsertCampaign): Promise<Campaign> {
    const [newCampaign] = await db.insert(campaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateCampaign(id: string, campaign: Partial<InsertCampaign>): Promise<Campaign> {
    const [updatedCampaign] = await db
      .update(campaigns)
      .set({ ...campaign, updatedAt: new Date() })
      .where(eq(campaigns.id, id))
      .returning();
    return updatedCampaign;
  }

  // Email operations
  async createEmailSend(emailSend: InsertEmailSend): Promise<EmailSend> {
    const [newEmailSend] = await db.insert(emailSends).values(emailSend).returning();
    return newEmailSend;
  }

  async getEmailSends(campaignId?: string): Promise<EmailSend[]> {
    const query = db.select().from(emailSends);
    
    if (campaignId) {
      return await query.where(eq(emailSends.campaignId, campaignId)).orderBy(desc(emailSends.createdAt));
    }
    
    return await query.orderBy(desc(emailSends.createdAt));
  }

  async updateEmailSend(id: string, emailSend: Partial<EmailSend>): Promise<EmailSend> {
    const [updatedEmailSend] = await db
      .update(emailSends)
      .set(emailSend)
      .where(eq(emailSends.id, id))
      .returning();
    return updatedEmailSend;
  }

  // Tracking operations
  async createTrackingEvent(event: Omit<TrackingEvent, 'id' | 'timestamp'>): Promise<TrackingEvent> {
    const [newEvent] = await db.insert(trackingEvents).values(event).returning();
    return newEvent;
  }

  // Analytics operations
  async getUserStats(userId: string): Promise<{
    sentCount: number;
    openRate: number;
    replyRate: number;
    matchCount: number;
  }> {
    // Get sent count
    const [sentResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(emailSends)
      .where(and(eq(emailSends.userId, userId), eq(emailSends.status, 'sent')));

    // Get match count
    const [matchResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(jobMatches)
      .where(eq(jobMatches.userId, userId));

    // Get open rate
    const [openResult] = await db
      .select({ count: sql<number>`count(distinct ${trackingEvents.sendId})` })
      .from(trackingEvents)
      .leftJoin(emailSends, eq(trackingEvents.sendId, emailSends.id))
      .where(and(
        eq(emailSends.userId, userId),
        eq(trackingEvents.eventType, 'open')
      ));

    // Get reply rate
    const [replyResult] = await db
      .select({ count: sql<number>`count(distinct ${trackingEvents.sendId})` })
      .from(trackingEvents)
      .leftJoin(emailSends, eq(trackingEvents.sendId, emailSends.id))
      .where(and(
        eq(emailSends.userId, userId),
        eq(trackingEvents.eventType, 'reply')
      ));

    const sentCount = sentResult?.count || 0;
    const openCount = openResult?.count || 0;
    const replyCount = replyResult?.count || 0;
    const matchCount = matchResult?.count || 0;

    return {
      sentCount,
      openRate: sentCount > 0 ? Math.round((openCount / sentCount) * 100) : 0,
      replyRate: sentCount > 0 ? Math.round((replyCount / sentCount) * 100) : 0,
      matchCount,
    };
  }
}

export const storage = new DatabaseStorage();
