# TokenPilot — System Architecture

## 1. Overview

TokenPilot is a web-based LLM Cost Optimizer designed to help users estimate monthly AI model expenses and explore potential cost-saving opportunities.

The application uses a React and TypeScript frontend, a Node.js and Express backend, Google Gemini for AI-assisted workload intake, and Supabase for persistent data storage.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| AI Integration | Google Gemini API |
| Database | Supabase |
| Styling | CSS |
| Icons | Lucide React |
| Version Control | Git and GitHub |

## 3. High-Level Architecture

```text
User
 |
 v
React + TypeScript Frontend
 |
 v
Express.js Backend
 |
 +--------------------+
 |                    |
 v                    v
Gemini API          Supabase
 |                    |
 v                    v
AI Workload        Usage Records
Intake             and Leads
 |
 v
Structured Workload Data

Frontend Cost Engine
 |
 v
Cost Calculation
 |
 v
Optimization Results
```

## 4. Frontend Architecture

The frontend is responsible for user interaction and displaying application data.

Main application areas include:

- Home page
- Cost Analyzer
- Dashboard
- Model Comparison
- Usage History
- Demo Request

The cost calculation utilities handle token-based cost estimation and optimization calculations.

## 5. Backend Architecture

The Express.js backend provides API endpoints for application operations.

Its responsibilities include:

- Handling frontend API requests.
- Integrating Google Gemini for workload intake.
- Managing usage records.
- Managing demo request leads.
- Communicating with Supabase.
- Keeping sensitive API credentials on the server.

## 6. AI Integration

Google Gemini is used to interpret natural-language workload descriptions and help convert them into structured workload information.

The application uses deterministic calculations for cost estimation rather than relying on AI-generated cost calculations.

## 7. Database Architecture

Supabase is used for persistent storage.

The application includes:

- `usage_records` — stores usage and cost analysis records.
- `leads` — stores submitted demo request information.

Database credentials are configured through backend environment variables.

## 8. Cost Calculation Flow

1. The user