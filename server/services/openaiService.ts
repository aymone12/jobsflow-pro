import OpenAI from "openai";
import type { ParsedCV } from "./cvService";
import type { Job } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "your-openai-api-key-here" 
});

class OpenAIService {
  async generateMotivationLetter(
    cvData: any, 
    job: Job, 
    language: string = 'english'
  ): Promise<string> {
    try {
      const prompt = `Generate a personalized motivation letter for the following job application.

Job Details:
- Position: ${job.title}
- Company: ${job.company}
- Location: ${job.location}
- Description: ${job.description}
- Requirements: ${job.requirements}

Candidate Profile:
- Name: ${cvData.name || 'Candidate'}
- Skills: ${(cvData.skills || []).join(', ')}
- Experience: ${(cvData.experience || []).map((exp: any) => `${exp.title} at ${exp.company}`).join(', ')}
- Education: ${(cvData.education || []).map((edu: any) => `${edu.degree} from ${edu.institution}`).join(', ')}

Language: ${language}

Create a professional, compelling motivation letter that:
1. Shows genuine interest in the specific role and company
2. Highlights relevant skills and experience from the CV
3. Demonstrates understanding of the job requirements
4. Maintains a professional yet personable tone
5. Is approximately 250-300 words
6. Is written in ${language}

Format the response as a complete letter with proper greeting and closing.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 800,
        temperature: 0.7,
      });

      return response.choices[0].message.content || "";
    } catch (error) {
      console.error("Error generating motivation letter:", error);
      throw new Error("Failed to generate motivation letter");
    }
  }

  async generateCVSuggestions(cvData: any, jobDescription?: string): Promise<string[]> {
    try {
      const prompt = `Analyze the following CV data and provide specific improvement suggestions.

CV Data:
${JSON.stringify(cvData, null, 2)}

${jobDescription ? `Job Description to tailor for:\n${jobDescription}\n` : ''}

Provide 5-8 specific, actionable suggestions to improve this CV. Focus on:
1. Content improvements
2. Missing information
3. Better skill presentation
4. Experience descriptions
${jobDescription ? '5. Tailoring for the specific job' : ''}

Return the response as a JSON array of suggestion strings.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a professional CV advisor. Provide practical, specific suggestions for CV improvement. Respond with JSON in this format: { 'suggestions': ['suggestion1', 'suggestion2', ...] }"
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{"suggestions":[]}');
      return result.suggestions || [];
    } catch (error) {
      console.error("Error generating CV suggestions:", error);
      throw new Error("Failed to generate CV suggestions");
    }
  }

  async translateText(text: string, targetLanguage: string): Promise<string> {
    try {
      const prompt = `Translate the following text to ${targetLanguage}. Maintain the professional tone and context:

${text}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1000,
        temperature: 0.3,
      });

      return response.choices[0].message.content || text;
    } catch (error) {
      console.error("Error translating text:", error);
      throw new Error("Failed to translate text");
    }
  }

  async optimizeJobDescription(jobDescription: string): Promise<{
    keywords: string[];
    requirements: string[];
    skills: string[];
  }> {
    try {
      const prompt = `Analyze this job description and extract key information:

${jobDescription}

Extract and categorize:
1. Important keywords for matching
2. Core requirements
3. Technical skills mentioned

Return the response as JSON with arrays for 'keywords', 'requirements', and 'skills'.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a job analysis expert. Extract key information from job descriptions. Respond with JSON in this format: { 'keywords': [], 'requirements': [], 'skills': [] }"
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{"keywords":[],"requirements":[],"skills":[]}');
      return result;
    } catch (error) {
      console.error("Error optimizing job description:", error);
      throw new Error("Failed to optimize job description");
    }
  }

  async generateEmailSubject(jobTitle: string, companyName: string, language: string = 'english'): Promise<string> {
    try {
      const prompt = `Generate a professional email subject line for a job application in ${language}.

Job: ${jobTitle}
Company: ${companyName}

Create a compelling subject line that:
1. Is clear and specific
2. Mentions the job title
3. Is professional
4. Would catch the recruiter's attention
5. Is appropriate for ${language} business communication

Return only the subject line, nothing else.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 100,
        temperature: 0.5,
      });

      return response.choices[0].message.content?.trim() || `Application for ${jobTitle} position`;
    } catch (error) {
      console.error("Error generating email subject:", error);
      return `Application for ${jobTitle} position`;
    }
  }
}

export const openaiService = new OpenAIService();
