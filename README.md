# AI Career Assistant Platform

An AI-powered platform that helps job seekers improve their resumes, prepare for technical interviews, and match themselves against job descriptions — all in one place.

---

## What It Does

### Resume Analyzer
Upload your resume as a PDF and get instant AI feedback. The platform extracts the text, sends it to an LLM, and returns a score out of 100 along with specific improvement suggestions. Helps you understand what recruiters and ATS systems see when they look at your resume.

### Interview Preparation
Select a role (Frontend, Backend, MERN, etc.) and a difficulty level (easy, medium, hard). The AI generates 7 tailored technical interview questions. Answer each one, and the AI evaluates your response with a score, feedback on what you did well, and suggestions on how to improve. At the end you get an overall session score.

### Job Match
Upload your resume PDF and paste a job description. The AI compares the two and returns a match score, a list of skills you already have that match the role, skills you're missing, and actionable suggestions to close the gap — essentially an AI-powered ATS check.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router, TypeScript, Tailwind CSS) |
| Backend | NestJS (TypeScript) |
| Database | PostgreSQL + Prisma ORM |
| AI | Groq API (llama-3.3-70b-versatile) |
| PDF Parsing | pdf-parse |

---

## Project Structure

```
ai-career-platform/
├── frontend/                  # Next.js app
│   ├── app/
│   │   ├── page.tsx           # Resume Analyzer
│   │   ├── interview/         # Interview Prep
│   │   └── job-match/         # Job Match
│   ├── components/Nav.tsx
│   └── services/api.ts        # API calls to backend
│
└── backend/                   # NestJS app
    ├── src/
    │   ├── ai/                # Groq AI service (shared)
    │   ├── resume/            # Resume upload + analysis
    │   ├── interview/         # Interview session management
    │   ├── job/               # Job match logic
    │   └── prisma/            # Database service
    └── prisma/
        └── schema.prisma      # DB models
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL running locally
- Groq API key — get one free at [console.groq.com](https://console.groq.com)

### Backend

```bash
cd backend
npm install
```

Create a `.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/ai_db"
GROQ_API_KEY="your_groq_api_key"
```

Run migrations and start:
```bash
npx prisma migrate dev
npm run start:dev
```

Backend runs on `http://localhost:3001`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/resume/upload` | Upload PDF, get AI score + feedback |
| POST | `/interview/start` | Start a new interview session |
| POST | `/interview/answer` | Submit an answer for evaluation |
| GET | `/interview/result/:id` | Get full session results |
| POST | `/job/match` | Upload resume PDF + job description text |

---

## How It Helps

- **Students & fresh grads** — get resume feedback before applying and practice interviews for specific roles
- **Mid-level devs** — check how well your profile matches a job before spending time applying
- **Career switchers** — identify skill gaps between your current experience and your target role
- **Interview anxiety** — practice with AI-generated questions at your own pace with instant feedback

---

## Contributing

Contributions are welcome! If you have ideas for new features, bug fixes, or improvements — feel free to open an issue or submit a pull request.

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: your feature"`
4. Push and open a PR

No contribution is too small — even fixing a typo helps.
