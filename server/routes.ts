import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { cvService } from "./services/cvService";
import { jobScrapingService } from "./services/jobScrapingService";
import { openaiService } from "./services/openaiService";
import { emailService } from "./services/emailService";
import { insertUserProfileSchema, insertJobSourceSchema, insertCampaignSchema } from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || 
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOCX files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const profile = await storage.getUserProfile(userId);
      const stats = await storage.getUserStats(userId);
      
      res.json({ 
        user, 
        profile, 
        stats 
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User Profile routes
  app.post('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertUserProfileSchema.parse({ ...req.body, userId });
      
      const existingProfile = await storage.getUserProfile(userId);
      
      let profile;
      if (existingProfile) {
        profile = await storage.updateUserProfile(userId, profileData);
      } else {
        profile = await storage.createUserProfile(profileData);
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error creating/updating profile:", error);
      res.status(500).json({ message: "Failed to save profile" });
    }
  });

  // CV routes
  app.get('/api/cvs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cvs = await storage.getUserCVs(userId);
      res.json(cvs);
    } catch (error) {
      console.error("Error fetching CVs:", error);
      res.status(500).json({ message: "Failed to fetch CVs" });
    }
  });

  app.post('/api/cvs/upload', isAuthenticated, upload.single('cv'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Parse the CV
      const parsedData = await cvService.parseCV(file.path, file.mimetype);
      const score = cvService.calculateCVScore(parsedData);
      
      // Save CV to database
      const cv = await storage.createCV({
        userId,
        filename: file.originalname,
        fileUrl: file.path, // In production, this would be a cloud storage URL
        parsedData,
        score,
        language: 'en',
        countryFormat: 'international'
      });

      res.json(cv);
    } catch (error) {
      console.error("Error uploading CV:", error);
      res.status(500).json({ message: "Failed to upload CV" });
    }
  });

  app.delete('/api/cvs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCV(id);
      res.json({ message: "CV deleted successfully" });
    } catch (error) {
      console.error("Error deleting CV:", error);
      res.status(500).json({ message: "Failed to delete CV" });
    }
  });

  // Job Source routes
  app.get('/api/job-sources', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sources = await storage.getUserJobSources(userId);
      res.json(sources);
    } catch (error) {
      console.error("Error fetching job sources:", error);
      res.status(500).json({ message: "Failed to fetch job sources" });
    }
  });

  app.post('/api/job-sources', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sourceData = insertJobSourceSchema.parse({ ...req.body, userId });
      
      const source = await storage.createJobSource(sourceData);
      
      // Start scraping in the background
      jobScrapingService.scrapeJobSource(source.id, source.url).catch(console.error);
      
      res.json(source);
    } catch (error) {
      console.error("Error creating job source:", error);
      res.status(500).json({ message: "Failed to create job source" });
    }
  });

  app.post('/api/job-sources/:id/scrape', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const source = await storage.getUserJobSources(req.user.claims.sub)
        .then(sources => sources.find(s => s.id === id));
      
      if (!source) {
        return res.status(404).json({ message: "Job source not found" });
      }

      // Start scraping
      const jobs = await jobScrapingService.scrapeJobSource(id, source.url);
      res.json({ message: "Scraping started", jobsFound: jobs.length });
    } catch (error) {
      console.error("Error scraping job source:", error);
      res.status(500).json({ message: "Failed to start scraping" });
    }
  });

  // Job and Matching routes
  app.get('/api/jobs', isAuthenticated, async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const jobs = await storage.getJobs(limit);
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  app.get('/api/job-matches', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 20;
      const matches = await storage.getUserJobMatches(userId, limit);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching job matches:", error);
      res.status(500).json({ message: "Failed to fetch job matches" });
    }
  });

  // Campaign routes
  app.get('/api/campaigns', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaigns = await storage.getUserCampaigns(userId);
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.post('/api/campaigns', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaignData = insertCampaignSchema.parse({ ...req.body, userId });
      
      const campaign = await storage.createCampaign(campaignData);
      res.json(campaign);
    } catch (error) {
      console.error("Error creating campaign:", error);
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  app.post('/api/campaigns/:id/start', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const campaign = await storage.getCampaign(id);
      if (!campaign || campaign.userId !== userId) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      // Update campaign status
      await storage.updateCampaign(id, { status: 'running' });
      
      // Start processing campaign
      emailService.processCampaign(id).catch(console.error);
      
      res.json({ message: "Campaign started successfully" });
    } catch (error) {
      console.error("Error starting campaign:", error);
      res.status(500).json({ message: "Failed to start campaign" });
    }
  });

  // Email and Application routes
  app.post('/api/apply/:jobId', isAuthenticated, async (req: any, res) => {
    try {
      const { jobId } = req.params;
      const userId = req.user.claims.sub;
      
      const job = await storage.getJobs().then(jobs => jobs.find(j => j.id === jobId));
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      const userCVs = await storage.getUserCVs(userId);
      if (userCVs.length === 0) {
        return res.status(400).json({ message: "No CV found. Please upload a CV first." });
      }

      const cv = userCVs[0]; // Use the first CV
      
      // Generate motivation letter using OpenAI
      const motivationLetter = await openaiService.generateMotivationLetter(
        cv.parsedData,
        job,
        'english'
      );

      // Create email send record
      const emailSend = await storage.createEmailSend({
        jobId: job.id,
        userId,
        toEmail: job.contactEmails?.[0] || 'hr@company.com',
        subject: `Application for ${job.title} position`,
        body: motivationLetter,
        motivationLetter,
        cvUrl: cv.fileUrl,
        status: 'pending'
      });

      res.json({ 
        message: "Application generated successfully",
        emailSend,
        motivationLetter 
      });
    } catch (error) {
      console.error("Error creating application:", error);
      res.status(500).json({ message: "Failed to create application" });
    }
  });

  // Tools routes
  app.post('/api/tools/fix-cv', isAuthenticated, async (req: any, res) => {
    try {
      const { cvId, jobDescription } = req.body;
      const cv = await storage.getCV(cvId);
      
      if (!cv) {
        return res.status(404).json({ message: "CV not found" });
      }

      const suggestions = await openaiService.generateCVSuggestions(cv.parsedData, jobDescription);
      res.json({ suggestions });
    } catch (error) {
      console.error("Error fixing CV:", error);
      res.status(500).json({ message: "Failed to generate CV suggestions" });
    }
  });

  app.post('/api/tools/translate', isAuthenticated, async (req: any, res) => {
    try {
      const { text, targetLanguage } = req.body;
      const translation = await openaiService.translateText(text, targetLanguage);
      res.json({ translation });
    } catch (error) {
      console.error("Error translating text:", error);
      res.status(500).json({ message: "Failed to translate text" });
    }
  });

  // Analytics routes
  app.get('/api/analytics/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Tracking routes
  app.get('/api/tracking/pixel/:sendId', async (req, res) => {
    const { sendId } = req.params;
    
    // Record open event
    await storage.createTrackingEvent({
      sendId,
      eventType: 'open',
      ipAddress: req.ip || null,
      userAgent: req.get('User-Agent') || '',
    }).catch(console.error);

    // Return 1x1 transparent pixel
    const pixel = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      'base64'
    );
    
    res.writeHead(200, {
      'Content-Type': 'image/png',
      'Content-Length': pixel.length
    });
    res.end(pixel);
  });

  const httpServer = createServer(app);
  return httpServer;
}
