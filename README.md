# TokenPilot — LLM Cost Optimizer

TokenPilot is a web-based LLM cost optimization platform that helps businesses estimate AI usage costs, compare model pricing, and identify potential savings through optimization strategies.

## Features

- **Cost Analysis:** Estimate monthly LLM spending based on token usage.
- **Multi-Model Comparison:** Compare different AI models and providers.
- **Optimization Recommendations:** Explore caching and batch processing opportunities.
- **Usage Dashboard:** Track and review API usage records.
- **AI Workload Assistant:** Convert plain-English workload descriptions into structured inputs.
- **Lead Capture:** Submit demo requests through the application.
- **Persistent Storage:** Store usage records and leads using Supabase.

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- Google Gemini API
- Supabase

## Project Structure

```text
TokenPilot/
├── backend/
├── public/
├── src/
│   ├── pages/
│   ├── services/
│   └── utils/
├── README.md
├── package.json
└── vite.config.ts
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/janhvihurdale/TokenPilot.git
cd TokenPilot
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file using the required environment variables:

```env
GEMINI_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Add your own credentials. Never commit secret keys.

### 4. Start the backend

```bash
node server.js
```

### 5. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

## Testing

Run the project's available test scripts:

```bash
npm test
```

## Security

- API keys are stored in backend environment variables.
- Sensitive credentials should never be committed to GitHub.
- Database operations are handled through the backend.

## Current Project Status

This repository contains the TokenPilot application source code. Refer to the project documentation for implementation details, testing, architecture, pricing assumptions, and known limitations.

## Author

Developed as part of a Web Development Intern take-home assignment.

**GitHub:** https://github.com/janhvihurdale/TokenPilot

## Application Screenshots

### Home Page
![TokenPilot Home](screenshots/home.png)

### Dashboard
![TokenPilot Dashboard](screenshots/dashboard.png)

### Cost Analyzer
![TokenPilot Cost Analyzer](screenshots/cost-analyzer.png)

