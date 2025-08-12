import fs from 'fs';

export interface ParsedCV {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  summary?: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  languages: string[];
  certifications?: string[];
}

export interface Experience {
  title: string;
  company: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  technologies?: string[];
}

export interface Education {
  degree: string;
  institution: string;
  location?: string;
  graduationDate?: string;
  gpa?: string;
}

class CVService {
  async parseCV(filePath: string, mimetype: string): Promise<ParsedCV> {
    try {
      let text = '';

      if (mimetype === 'application/pdf') {
        // Dynamically import pdf-parse to avoid startup issues
        const pdf = await import('pdf-parse');
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf.default(dataBuffer);
        text = data.text;
      } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        // For DOCX files, we'd need a library like mammoth
        // For now, we'll simulate parsing
        text = fs.readFileSync(filePath, 'utf8');
      }

      return this.extractInfoFromText(text);
    } catch (error) {
      console.error('Error parsing CV:', error);
      throw new Error('Failed to parse CV');
    }
  }

  private extractInfoFromText(text: string): ParsedCV {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    const parsed: ParsedCV = {
      experience: [],
      education: [],
      skills: [],
      languages: []
    };

    // Extract email
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const emailMatch = text.match(emailRegex);
    if (emailMatch) {
      parsed.email = emailMatch[0];
    }

    // Extract phone
    const phoneRegex = /\b(\+?[\d\s\-\(\)]{8,15})\b/g;
    const phoneMatch = text.match(phoneRegex);
    if (phoneMatch) {
      parsed.phone = phoneMatch[0];
    }

    // Extract name (first non-empty line that's not an email or phone)
    for (const line of lines) {
      if (!emailRegex.test(line) && !phoneRegex.test(line) && line.length > 2 && line.length < 50) {
        parsed.name = line;
        break;
      }
    }

    // Extract skills (look for common skill section headers)
    const skillsSectionRegex = /(skills?|technologies?|technical skills?|competencies)[:]*\s*/i;
    const skillsIndex = lines.findIndex(line => skillsSectionRegex.test(line));
    
    if (skillsIndex !== -1) {
      // Get next few lines after skills header
      const skillLines = lines.slice(skillsIndex + 1, skillsIndex + 5);
      for (const line of skillLines) {
        // Split by common separators and extract skills
        const skills = line.split(/[,•·|]/)
          .map(skill => skill.trim())
          .filter(skill => skill.length > 1 && skill.length < 30);
        parsed.skills.push(...skills);
      }
    }

    // Extract basic experience info
    const experienceKeywords = ['experience', 'employment', 'work history', 'career'];
    const experienceIndex = lines.findIndex(line => 
      experienceKeywords.some(keyword => line.toLowerCase().includes(keyword))
    );

    if (experienceIndex !== -1) {
      // Look for job titles and companies in the following lines
      const experienceLines = lines.slice(experienceIndex + 1, experienceIndex + 10);
      
      for (let i = 0; i < experienceLines.length - 1; i++) {
        const line = experienceLines[i];
        const nextLine = experienceLines[i + 1];
        
        // If line looks like a job title and next line like a company
        if (line.length < 50 && nextLine.length < 50) {
          parsed.experience.push({
            title: line,
            company: nextLine,
            description: experienceLines[i + 2] || ''
          });
        }
      }
    }

    // Extract education
    const educationKeywords = ['education', 'academic', 'university', 'college', 'degree'];
    const educationIndex = lines.findIndex(line => 
      educationKeywords.some(keyword => line.toLowerCase().includes(keyword))
    );

    if (educationIndex !== -1) {
      const educationLines = lines.slice(educationIndex + 1, educationIndex + 5);
      
      for (const line of educationLines) {
        if (line.length > 10 && line.length < 100) {
          parsed.education.push({
            degree: line,
            institution: educationLines[educationLines.indexOf(line) + 1] || ''
          });
        }
      }
    }

    // Extract languages
    const languageKeywords = ['languages', 'language skills'];
    const languageIndex = lines.findIndex(line => 
      languageKeywords.some(keyword => line.toLowerCase().includes(keyword))
    );

    if (languageIndex !== -1) {
      const languageLines = lines.slice(languageIndex + 1, languageIndex + 3);
      for (const line of languageLines) {
        const languages = line.split(/[,•·|]/)
          .map(lang => lang.trim())
          .filter(lang => lang.length > 1 && lang.length < 20);
        parsed.languages.push(...languages);
      }
    }

    return parsed;
  }

  calculateCVScore(parsedCV: ParsedCV): number {
    let score = 0;
    
    // Basic information completeness (40 points)
    if (parsedCV.name) score += 5;
    if (parsedCV.email) score += 10;
    if (parsedCV.phone) score += 5;
    if (parsedCV.summary) score += 10;
    if (parsedCV.location) score += 5;
    if (parsedCV.languages?.length > 0) score += 5;

    // Experience section (30 points)
    if (parsedCV.experience?.length > 0) {
      score += 10;
      if (parsedCV.experience.length >= 2) score += 10;
      if (parsedCV.experience.some(exp => exp.description && exp.description.length > 50)) {
        score += 10;
      }
    }

    // Skills section (20 points)
    if (parsedCV.skills?.length > 0) {
      score += 5;
      if (parsedCV.skills.length >= 5) score += 10;
      if (parsedCV.skills.length >= 10) score += 5;
    }

    // Education section (10 points)
    if (parsedCV.education?.length > 0) {
      score += 5;
      if (parsedCV.education.some(edu => edu.degree && edu.institution)) {
        score += 5;
      }
    }

    return Math.min(score, 100); // Cap at 100
  }

  formatCVForCountry(parsedCV: ParsedCV, country: string, language: string): any {
    // Basic country-specific formatting
    const countryFormats: Record<string, any> = {
      'germany': {
        includePhoto: true,
        includeBirthDate: true,
        includeMaritalStatus: true,
        dateFormat: 'DD.MM.YYYY'
      },
      'france': {
        includePhoto: true,
        includeBirthDate: false,
        includeMaritalStatus: false,
        dateFormat: 'DD/MM/YYYY'
      },
      'netherlands': {
        includePhoto: false,
        includeBirthDate: false,
        includeMaritalStatus: false,
        dateFormat: 'DD-MM-YYYY'
      },
      'international': {
        includePhoto: false,
        includeBirthDate: false,
        includeMaritalStatus: false,
        dateFormat: 'MM/DD/YYYY'
      }
    };

    return {
      ...parsedCV,
      format: countryFormats[country.toLowerCase()] || countryFormats['international'],
      language,
      country
    };
  }
}

export const cvService = new CVService();
