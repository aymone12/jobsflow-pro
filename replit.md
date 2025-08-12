# JobFlow Pro - Automated Job Application Platform

## Overview

JobFlow Pro is a production-grade SaaS platform designed to automate job applications across Europe. The platform uses AI-powered matching algorithms to find relevant jobs, generates personalized CVs and motivation letters for different countries, and automatically applies to positions through email automation. Built with a modern full-stack architecture, it features comprehensive user profile management, job scraping capabilities, intelligent matching systems, and email deliverability optimization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing without the overhead of React Router
- **Styling**: Tailwind CSS with shadcn/ui components for consistent, customizable UI design
- **State Management**: TanStack React Query for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds
- **Component System**: Radix UI primitives with custom styling for accessibility and consistency

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript for type safety across the entire application
- **Authentication**: Replit Auth integration with OpenID Connect (OIDC) for secure user management
- **Session Management**: Express sessions with PostgreSQL storage for persistent user sessions
- **File Handling**: Multer middleware for CV uploads with PDF and DOCX support
- **Error Handling**: Centralized error middleware with structured error responses

### Database & ORM
- **Database**: PostgreSQL as the primary relational database
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema Design**: Comprehensive tables for users, profiles, CVs, jobs, campaigns, and email tracking
- **Migrations**: Drizzle Kit for database schema versioning and deployment

### AI & ML Integration
- **LLM Provider**: OpenAI GPT-4o for CV analysis, job matching, and content generation
- **Embedding System**: OpenAI embeddings for semantic job matching beyond keyword matching
- **CV Processing**: PDF and DOCX parsing with structured JSON output for profile creation
- **Content Generation**: AI-powered motivation letter creation tailored to specific jobs and countries

### Job Data Management
- **Web Scraping**: Automated job scraping from career pages and job boards with rate limiting
- **Data Storage**: Structured job data with source tracking and metadata
- **Matching Engine**: Multi-factor matching algorithm combining keywords, semantic similarity, and user preferences
- **Source Management**: User-configurable job sources with crawling schedules

### Email System Architecture
- **Primary Method**: Gmail OAuth API for sending emails as the authenticated user
- **Fallback Options**: Transactional email providers (SendGrid, Mailgun, AWS SES) for reliability
- **Deliverability**: SPF, DKIM, and DMARC implementation for email authentication
- **Scheduling**: Time-zone aware email scheduling respecting target country business hours
- **Tracking**: Comprehensive email analytics including opens, replies, and engagement metrics

### Campaign Management
- **Automation Engine**: Configurable campaign system for automated job applications
- **Personalization**: Dynamic CV and motivation letter generation per application
- **Rate Limiting**: Anti-spam measures and respectful application pacing
- **Status Tracking**: Real-time campaign monitoring and performance analytics

### File Storage & Processing
- **Upload Handling**: Secure file upload with type validation and size limits
- **CV Processing**: Automated parsing and analysis of uploaded CVs
- **Format Conversion**: Multi-country CV formatting (German, French, Dutch standards)
- **Storage Strategy**: Local file storage with metadata tracking in database

## External Dependencies

### Core Services
- **Neon Database**: Serverless PostgreSQL hosting for scalable data storage
- **OpenAI API**: GPT-4o model for AI-powered content generation and job matching
- **Replit Auth**: OIDC-based authentication service for user management

### Development & Deployment
- **Replit Platform**: Integrated development and deployment environment
- **Vite**: Build tool and development server with hot module replacement
- **TypeScript**: Language-level type checking and enhanced developer experience

### Email & Communication
- **Gmail API**: Primary email sending method through OAuth authentication
- **SendGrid/Mailgun/AWS SES**: Fallback transactional email services for reliability

### UI & Styling Libraries
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Radix UI**: Unstyled, accessible UI primitives for complex components
- **Lucide React**: Comprehensive icon library for consistent iconography
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind

### Data Processing Libraries
- **pdf-parse**: PDF file parsing for CV content extraction
- **Drizzle ORM**: Type-safe database operations and query building
- **TanStack React Query**: Server state management and API caching
- **React Hook Form**: Form handling with validation and error management

### Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **zod**: Schema validation for type-safe data handling
- **class-variance-authority**: Utility for managing conditional CSS classes
- **nanoid**: Secure, URL-safe unique ID generation