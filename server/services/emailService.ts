import { storage } from "../storage";
import { openaiService } from "./openaiService";
import type { Campaign, EmailSend } from "@shared/schema";

class EmailService {
  async processCampaign(campaignId: string): Promise<void> {
    try {
      const campaign = await storage.getCampaign(campaignId);
      if (!campaign) {
        throw new Error("Campaign not found");
      }

      console.log(`Processing campaign: ${campaign.name}`);

      const targetJobIds = campaign.targetJobIds || [];
      const userCVs = await storage.getUserCVs(campaign.userId);
      
      if (userCVs.length === 0) {
        throw new Error("No CV found for user");
      }

      const primaryCV = userCVs[0];

      for (const jobId of targetJobIds) {
        try {
          await this.createJobApplication(campaign, jobId, primaryCV);
          
          // Add delay between applications to avoid being flagged as spam
          await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (error) {
          console.error(`Error processing job ${jobId}:`, error);
          // Continue with other jobs
        }
      }

      // Update campaign status
      await storage.updateCampaign(campaignId, { 
        status: 'completed',
        settings: {
          ...(campaign.settings || {}),
          completedAt: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error(`Error processing campaign ${campaignId}:`, error);
      await storage.updateCampaign(campaignId, { status: 'failed' });
    }
  }

  private async createJobApplication(campaign: Campaign, jobId: string, cv: any): Promise<void> {
    const jobs = await storage.getJobs();
    const job = jobs.find(j => j.id === jobId);
    
    if (!job) {
      console.error(`Job ${jobId} not found`);
      return;
    }

    // Generate personalized content using OpenAI
    const motivationLetter = await openaiService.generateMotivationLetter(
      cv.parsedData,
      job,
      'english' // TODO: Get from user preferences
    );

    const subject = await openaiService.generateEmailSubject(
      job.title,
      job.company,
      'english'
    );

    // Get contact email (prefer HR emails)
    const contactEmail = job.contactEmails?.find(email => 
      email.includes('hr') || email.includes('careers') || email.includes('talent')
    ) || job.contactEmails?.[0] || 'hr@company.com';

    // Create email send record
    const emailSend = await storage.createEmailSend({
      campaignId: campaign.id,
      jobId: job.id!,
      userId: campaign.userId,
      toEmail: contactEmail,
      subject,
      body: motivationLetter,
      motivationLetter,
      cvUrl: cv.fileUrl,
      status: 'pending'
    });

    // In production, this would integrate with Gmail API or SMTP service
    console.log(`Email application created for ${job.title} at ${job.company}`);
    console.log(`To: ${contactEmail}`);
    console.log(`Subject: ${subject}`);
  }

  async sendEmail(emailSendId: string): Promise<boolean> {
    try {
      const emailSends = await storage.getEmailSends();
      const emailSend = emailSends.find(e => e.id === emailSendId);
      
      if (!emailSend) {
        throw new Error("Email send record not found");
      }

      // In production, this would use Gmail OAuth API or transactional email service
      // For now, we'll simulate sending
      
      console.log(`Sending email to ${emailSend.toEmail}`);
      console.log(`Subject: ${emailSend.subject}`);
      
      // Update email status to sent
      await storage.updateEmailSend(emailSendId, {
        status: 'sent',
        sentAt: new Date()
      });

      // Simulate tracking pixel in email body
      const trackingPixelUrl = `${process.env.BASE_URL || 'http://localhost:5000'}/api/tracking/pixel/${emailSendId}`;
      
      console.log(`Email sent successfully with tracking pixel: ${trackingPixelUrl}`);
      
      return true;
    } catch (error) {
      console.error(`Error sending email ${emailSendId}:`, error);
      
      // Update status to failed
      await storage.updateEmailSend(emailSendId, {
        status: 'failed'
      });
      
      return false;
    }
  }

  async scheduleEmail(emailSendId: string, scheduledTime: Date): Promise<void> {
    // In production, this would integrate with a job queue like BullMQ
    const delay = scheduledTime.getTime() - Date.now();
    
    if (delay > 0) {
      setTimeout(async () => {
        await this.sendEmail(emailSendId);
      }, delay);
    } else {
      await this.sendEmail(emailSendId);
    }
  }

  // Simulate Gmail OAuth integration
  async connectGmailAccount(userId: string, accessToken: string): Promise<boolean> {
    try {
      // In production, this would:
      // 1. Verify the access token with Google
      // 2. Store the refresh token securely
      // 3. Set up webhook for email replies
      
      console.log(`Connected Gmail account for user ${userId}`);
      return true;
    } catch (error) {
      console.error("Error connecting Gmail account:", error);
      return false;
    }
  }

  async generateEmailTemplate(jobTitle: string, companyName: string, userName: string): Promise<string> {
    const template = `Dear Hiring Manager,

I hope this email finds you well. I am writing to express my strong interest in the ${jobTitle} position at ${companyName}.

With my background in software development and passion for innovative technology solutions, I believe I would be a valuable addition to your team. I am particularly excited about the opportunity to contribute to ${companyName}'s mission and growth.

Please find my resume attached for your review. I would welcome the opportunity to discuss how my skills and experience align with your team's needs.

Thank you for considering my application. I look forward to hearing from you.

Best regards,
${userName}

---
This email was sent through JobFlow Pro - Automated Job Application Platform`;

    return template;
  }
}

export const emailService = new EmailService();
