import { storage } from "../storage";
import type { InsertJob } from "@shared/schema";

// Mock Google Jobs API service
// In production, you would use the actual Google Jobs API with the provided API key
class JobScrapingService {
  private apiKey = process.env.GOOGLE_JOBS_API_KEY || "1d6e24991d77b861f231b45422789da9";

  async scrapeJobSource(sourceId: string, url: string): Promise<any[]> {
    try {
      console.log(`Starting to scrape jobs from: ${url}`);
      
      // Update last crawled timestamp
      await storage.updateJobSource(sourceId, { 
        lastCrawledAt: new Date() 
      });

      // In production, this would make actual API calls to scrape job data
      // For now, we'll simulate finding jobs based on the URL
      const jobs = await this.mockScrapeJobs(url, sourceId);
      
      // Save jobs to database
      for (const jobData of jobs) {
        try {
          await storage.createJob(jobData);
        } catch (error) {
          console.error('Error saving job:', error);
          // Continue with other jobs even if one fails
        }
      }

      console.log(`Successfully scraped ${jobs.length} jobs from ${url}`);
      return jobs;
    } catch (error) {
      console.error(`Error scraping ${url}:`, error);
      throw error;
    }
  }

  private async mockScrapeJobs(url: string, sourceId: string): Promise<InsertJob[]> {
    // This simulates scraping different types of job sources
    const mockJobs: InsertJob[] = [];
    
    // Determine job source type based on URL
    if (url.includes('linkedin')) {
      mockJobs.push(...this.generateLinkedInJobs(sourceId));
    } else if (url.includes('indeed')) {
      mockJobs.push(...this.generateIndeedJobs(sourceId));
    } else if (url.includes('careers') || url.includes('jobs')) {
      mockJobs.push(...this.generateCompanyJobs(sourceId, url));
    } else {
      mockJobs.push(...this.generateGenericJobs(sourceId));
    }

    return mockJobs;
  }

  private generateLinkedInJobs(sourceId: string): InsertJob[] {
    return [
      {
        sourceId,
        title: "Senior Frontend Developer",
        company: "TechCorp Solutions",
        location: "Berlin, Germany",
        description: "We are looking for a Senior Frontend Developer to join our dynamic team. You will be responsible for developing user-facing features using React, TypeScript, and modern web technologies.",
        requirements: "5+ years experience with React, TypeScript, JavaScript, HTML5, CSS3. Experience with state management libraries like Redux or Zustand.",
        contactEmails: ["hr@techcorp.com", "careers@techcorp.com"],
        jobUrl: "https://linkedin.com/jobs/senior-frontend-developer-123456",
        salary: "€70,000 - €90,000",
        postedDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random date within last week
      },
      {
        sourceId,
        title: "Full Stack Engineer",
        company: "InnovateLab",
        location: "Amsterdam, Netherlands",
        description: "Join our innovative team as a Full Stack Engineer. Work on cutting-edge projects using React, Node.js, and cloud technologies.",
        requirements: "Experience with React, Node.js, PostgreSQL, AWS or GCP. Knowledge of CI/CD pipelines and containerization.",
        contactEmails: ["talent@innovatelab.com"],
        jobUrl: "https://linkedin.com/jobs/full-stack-engineer-789012",
        salary: "€65,000 - €85,000",
        postedDate: new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000),
      }
    ];
  }

  private generateIndeedJobs(sourceId: string): InsertJob[] {
    return [
      {
        sourceId,
        title: "React Developer",
        company: "StartupHub",
        location: "Paris, France",
        description: "Exciting opportunity for a React Developer in a fast-growing startup. Work with modern technologies and make a real impact.",
        requirements: "3+ years React experience, JavaScript, CSS3, RESTful APIs. Experience with agile methodologies.",
        contactEmails: ["jobs@startuphub.fr"],
        jobUrl: "https://indeed.com/jobs/react-developer-345678",
        salary: "€50,000 - €70,000",
        postedDate: new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000),
      }
    ];
  }

  private generateCompanyJobs(sourceId: string, url: string): InsertJob[] {
    // Extract company name from URL
    const urlParts = url.split('/');
    const domain = urlParts[2] || 'company.com';
    const companyName = domain.replace('.com', '').replace('www.', '');

    return [
      {
        sourceId,
        title: "Software Engineer",
        company: companyName.charAt(0).toUpperCase() + companyName.slice(1),
        location: "Munich, Germany",
        description: `Join our engineering team at ${companyName}. Work on challenging projects and grow your career with us.`,
        requirements: "Bachelor's degree in Computer Science or related field. Proficiency in JavaScript, Python, or Java.",
        contactEmails: [`careers@${domain}`],
        jobUrl: url,
        salary: "€60,000 - €80,000",
        postedDate: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000),
      }
    ];
  }

  private generateGenericJobs(sourceId: string): InsertJob[] {
    const jobTitles = [
      "Frontend Developer",
      "Backend Developer", 
      "DevOps Engineer",
      "Product Manager",
      "UX/UI Designer",
      "Data Scientist",
      "Mobile Developer"
    ];

    const companies = [
      "Digital Innovations GmbH",
      "European Tech Solutions",
      "Startup Accelerator",
      "CloudFirst Technologies",
      "AI Solutions Lab"
    ];

    const locations = [
      "Vienna, Austria",
      "Copenhagen, Denmark",
      "Stockholm, Sweden",
      "Barcelona, Spain",
      "Milan, Italy"
    ];

    return Array.from({ length: 3 }, (_, i) => ({
      sourceId,
      title: jobTitles[Math.floor(Math.random() * jobTitles.length)],
      company: companies[Math.floor(Math.random() * companies.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      description: "Exciting opportunity to work with modern technologies in a dynamic environment. Join our team and make an impact.",
      requirements: "Experience with modern web technologies, strong problem-solving skills, and passion for innovation.",
      contactEmails: [`hr@company${i + 1}.com`],
      jobUrl: `https://example.com/jobs/${i + 1}`,
      salary: "€55,000 - €75,000",
      postedDate: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
    }));
  }

  // Mock job matching algorithm
  async matchJobsForUser(userId: string): Promise<void> {
    try {
      const userCVs = await storage.getUserCVs(userId);
      const recentJobs = await storage.getJobs(50);

      if (userCVs.length === 0 || recentJobs.length === 0) {
        return;
      }

      const primaryCV = userCVs[0];
      
      for (const job of recentJobs) {
        const score = this.calculateMatchScore(primaryCV.parsedData, job);
        
        if (score >= 50) { // Only create matches above 50% threshold
          const matchedKeywords = this.extractMatchedKeywords(primaryCV.parsedData, job);
          
          await storage.createJobMatch({
            userId,
            jobId: job.id!,
            cvId: primaryCV.id,
            score: (score / 100).toString(), // Convert to decimal for database
            matchedKeywords,
            reasons: {
              skillMatch: score >= 80,
              locationMatch: true,
              experienceMatch: score >= 70,
              titleMatch: this.checkTitleMatch(primaryCV.parsedData, job.title)
            }
          });
        }
      }
    } catch (error) {
      console.error('Error matching jobs for user:', error);
    }
  }

  private calculateMatchScore(cvData: any, job: any): number {
    let score = 0;
    
    if (!cvData || !job) return 0;

    const cvSkills = cvData.skills || [];
    const cvExperience = cvData.experience || [];
    
    const jobText = `${job.title} ${job.description} ${job.requirements}`.toLowerCase();
    
    // Skill matching (40 points max)
    let skillMatches = 0;
    for (const skill of cvSkills) {
      if (jobText.includes(skill.toLowerCase())) {
        skillMatches++;
      }
    }
    score += Math.min(skillMatches * 8, 40);

    // Experience matching (30 points max)
    let experienceMatches = 0;
    for (const exp of cvExperience) {
      if (exp.title && jobText.includes(exp.title.toLowerCase())) {
        experienceMatches++;
      }
      if (exp.technologies) {
        for (const tech of exp.technologies) {
          if (jobText.includes(tech.toLowerCase())) {
            experienceMatches++;
          }
        }
      }
    }
    score += Math.min(experienceMatches * 5, 30);

    // Title matching (20 points max)
    if (this.checkTitleMatch(cvData, job.title)) {
      score += 20;
    }

    // Random factor to simulate other matching criteria (10 points max)
    score += Math.random() * 10;

    return Math.min(Math.round(score), 100);
  }

  private checkTitleMatch(cvData: any, jobTitle: string): boolean {
    const experience = cvData.experience || [];
    const jobTitleLower = jobTitle.toLowerCase();
    
    for (const exp of experience) {
      if (exp.title && exp.title.toLowerCase().includes(jobTitleLower.split(' ')[0])) {
        return true;
      }
    }
    
    return false;
  }

  private extractMatchedKeywords(cvData: any, job: any): string[] {
    const keywords: string[] = [];
    const cvSkills = cvData.skills || [];
    const jobText = `${job.title} ${job.description} ${job.requirements}`.toLowerCase();
    
    for (const skill of cvSkills) {
      if (jobText.includes(skill.toLowerCase())) {
        keywords.push(skill);
      }
    }
    
    return keywords.slice(0, 10); // Limit to top 10 matches
  }
}

export const jobScrapingService = new JobScrapingService();
