# HirePilot Setup

## Prerequisites
- Node.js 18+
- PostgreSQL
- OpenAI API key

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your database URL and OpenAI key

# Run database migrations
npx prisma migrate dev

# Start development server
npm run dev
```

## Database

```bash
# Generate Prisma client
npx prisma generate

# Create a migration after schema changes
npx prisma migrate dev --name <name>

# Open Prisma Studio
npx prisma studio
```

## AI Provider

The app uses OpenAI-compatible APIs. Set your key in `.env`:

```
OPENAI_API_KEY="sk-..."
```

For **OpenRouter** or other OpenAI-compatible providers, also set:

```
OPENAI_BASE_URL="https://openrouter.ai/api/v1"
```

Leave `OPENAI_BASE_URL` unset to use OpenAI directly.

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Set the following environment variables in Vercel:
- `DATABASE_URL` (use a hosted PostgreSQL like Neon or Supabase)
- `OPENAI_API_KEY`
- `OPENAI_BASE_URL` (only if using OpenRouter or alternative provider)

The build command in `vercel.json` runs `prisma generate` automatically.

## Project Structure

```
src/
  actions/       - Server actions (resume upload, analysis, chat)
  components/
    analysis/    - Match analysis UI components
    chat/        - Career coach chat interface
    landing/     - Landing page components
    layout/      - Header, theme toggle
    ui/          - shadcn/ui components
  lib/
    openai.ts       - OpenAI client
    prisma.ts       - Prisma client
    services/       - Business logic (analysis, chat, PDF)
    schemas/        - Zod schemas
  app/            - Next.js App Router pages
  types/          - TypeScript types and declarations
prisma/
  schema.prisma   - Database schema
```
