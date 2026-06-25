# HirePilot

AI-powered resume-to-job-description match analysis with a streaming career coach chat.

## Features

- **Match Analysis** — Upload a PDF resume, paste a job description, and get a structured breakdown of fit score, skill gaps, keyword matches, strengths/weaknesses, and actionable improvements.
- **Score Gauge** — Color-coded circular gauge (green/amber/red) shows overall match percentage at a glance.
- **ATS Readiness** — Estimates how applicant-tracking-system-friendly the resume is for the given role.
- **Skill Gap Detection** — Identifies missing skills and keywords from the job description.
- **Expandable Insights** — Interview risk areas and top action items in an accordion layout.
- **Career Coach Chat** — Streaming chatbot that knows the resume, job description, and analysis results. Provides tailored advice, interview prep, and learning roadmaps.
- **Dark Mode** — Light/dark theme toggle powered by `next-themes`.
- **Mobile Responsive** — Optimized for all screen sizes.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui |
| Database | PostgreSQL via Prisma ORM |
| AI | OpenAI SDK (OpenAI / OpenRouter / any OpenAI-compatible API) |
| PDF | pdf-parse |
| Streaming Chat | Raw `ReadableStream` reader |
| Deployment | Vercel |

## Prerequisites

- Node.js 18+
- PostgreSQL (or [Neon](https://neon.tech) serverless Postgres)
- OpenAI API key (or [OpenRouter](https://openrouter.ai) key)

## Quick Start

```bash
# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env

# Edit .env with your database URL and API key
#   DATABASE_URL="postgresql://..."
#   OPENAI_API_KEY="sk-..."
#   OPENAI_BASE_URL="https://openrouter.ai/api/v1"  # optional, for non-OpenAI providers
#   OPENAI_MODEL="gpt-4o"                            # optional, default: gpt-4o

# Run database migrations
npx prisma migrate dev

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `OPENAI_API_KEY` | Yes | — | OpenAI or OpenRouter API key |
| `OPENAI_BASE_URL` | No | `https://api.openai.com/v1` | Base URL for OpenAI-compatible API |
| `OPENAI_MODEL` | No | `gpt-4o` | Model identifier (e.g. `gpt-4o`, `claude-3.5-sonnet`, `openai/gpt-4o:free`) |

## Scripts

```bash
pnpm dev       # Start dev server
pnpm build     # Production build
pnpm start     # Start production server
pnpm lint      # Run ESLint
```

## Database

```bash
npx prisma generate          # Generate Prisma client after schema changes
npx prisma migrate dev       # Create and apply a new migration
npx prisma migrate deploy    # Apply migrations in production
npx prisma studio            # Open Prisma Studio (GUI)
```

## Deployment

The project is ready for Vercel deployment:

```bash
npm i -g vercel
vercel
```

Set the same environment variables in the Vercel dashboard. The build command (`npx prisma generate && next build`) runs automatically via `vercel.json`.

## Architecture

See [DEVELOPER.md](./DEVELOPER.md) for a detailed walkthrough of the codebase structure, data flow, and key implementation decisions.

## Project Status

This is a single-user demo. Auth (NextAuth / Clerk) needs to be added before production use. Currently all operations use a hardcoded `demo@hirepilot.dev` user.
