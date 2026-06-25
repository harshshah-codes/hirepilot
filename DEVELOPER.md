# Developer Guide

## Directory Layout

```
src/
├── actions/          # Server actions (data mutations via "use server")
│   ├── analysis.ts   #   createAnalysis, getAnalyses, getAnalysisById
│   ├── resume.ts     #   uploadResume, getResumes
│   └── chat.ts       #   getConversation, getConversationMessages
│
├── app/              # Next.js App Router pages
│   ├── page.tsx                        # Landing page (LandingHero)
│   ├── layout.tsx                      # Root layout (fonts, Providers, Header)
│   ├── globals.css                     # Tailwind v4 + theme variables
│   ├── providers.tsx                   # ThemeProvider + Toaster
│   ├── api/
│   │   └── chat/route.ts              # POST /api/chat (streaming endpoint)
│   └── dashboard/
│       ├── page.tsx                   # Dashboard (upload + analyze form + history)
│       └── [id]/page.tsx              # Analysis detail (tabs: results + chat)
│
├── components/
│   ├── analysis/      # Analysis result display components
│   │   ├── score-gauge.tsx            # SVG circular score meter
│   │   ├── skill-gap-card.tsx         # Missing skills/keywords badges
│   │   ├── ats-score.tsx              # ATS readiness estimator
│   │   ├── strengths-weaknesses.tsx   # Side-by-side comparison cards
│   │   ├── resume-improvements.tsx    # Numbered improvement list
│   │   ├── expandable-insights.tsx    # Accordion for risks + actions
│   │   ├── results-dashboard.tsx      # Orchestrator for all above
│   │   └── results-skeleton.tsx       # Loading skeleton
│   │
│   ├── chat/
│   │   └── chat-interface.tsx         # Streaming chat UI
│   │
│   ├── landing/
│   │   ├── hero.tsx                   # Landing page hero section
│   │   └── features-grid.tsx          # Reusable feature cards
│   │
│   ├── layout/
│   │   ├── header.tsx                 # Sticky top navbar
│   │   └── theme-toggle.tsx           # Dark/light toggle
│   │
│   └── ui/            # shadcn/ui primitives (12 components)
│       ├── accordion.tsx, avatar.tsx, badge.tsx, button.tsx
│       ├── card.tsx, input.tsx, label.tsx, progress.tsx
│       ├── scroll-area.tsx, separator.tsx, skeleton.tsx, tabs.tsx
│
├── lib/
│   ├── openai.ts      # OpenAI client singleton
│   ├── prisma.ts      # PrismaClient singleton (cached in dev)
│   ├── config.ts      # Model name + structured output detection
│   ├── demo-user.ts   # Auto-provisions demo@hirepilot.dev user
│   ├── utils.ts       # cn() helper (clsx + tailwind-merge)
│   ├── schemas/
│   │   └── analysis.ts   # Zod schema for AI analysis output
│   └── services/
│       ├── analysis.ts # analyzeResumeAndJob — AI match analysis
│       ├── chat.ts     # careerCoachChat — context-aware chat
│       └── pdf.ts      # extractTextFromPDF — pdf-parse wrapper
│
└── types/
    ├── index.ts        # AnalysisResult, ResumeInfo, MessageWithRole
    └── pdf-parse.d.ts  # pdf-parse type declarations

prisma/
└── schema.prisma       # Database schema (5 models)
```

## Data Flow

### Analysis Flow
```
Upload PDF → extractTextFromPDF() → store Resume in DB
  → User pastes job description → analyzeResumeAndJob()
  → OpenAI returns structured JSON → store Analysis in DB
  → Dashboard reads Analysis → renders results components
```

### Chat Flow
```
User types message → ChatInterface sends POST /api/chat
  → API route saves user message to DB
  → Constructs context (resume + job + analysis + history)
  → OpenAI streaming response → ReadableStream chunks to client
  → ChatInterface appends chunks to state → renders markdown
  → Stream ends → API route saves assistant message to DB
```

## Database Schema

```
User ───┬── Resume
        ├── Analysis ───┬── Resume
        │               └── Conversation ───┬── Message
        └── Conversation
```

- **User**: `id`, `email`, `name`, timestamps
- **Resume**: `id`, `userId`, `filename`, `content` (extracted text), timestamps
- **Analysis**: `id`, `userId`, `resumeId`, `jobDescription`, `jobTitle?`, `company?`, `matchScore`, `summary`, `missingSkills[]`, `missingKeywords[]`, `strengths[]`, `weaknesses[]`, `resumeImprovements[]`, `interviewRiskAreas[]`, `topActions[]`, `rawResponse?`, timestamps
- **Conversation**: `id`, `analysisId`, `userId`, `title`, timestamps
- **Message**: `id`, `conversationId`, `role`, `content`, timestamps

All foreign keys cascade on delete.

## AI Integration

### Provider Configuration

The OpenAI client reads `OPENAI_BASE_URL` and `OPENAI_API_KEY` from env. This works with:
- **OpenAI** (default): no `OPENAI_BASE_URL` set
- **OpenRouter**: set `OPENAI_BASE_URL=https://openrouter.ai/api/v1`
- Any OpenAI-compatible API

### Model Selection

Set `OPENAI_MODEL` in env (default: `gpt-4o`). The `supportsStructuredOutput()` function in `config.ts` detects whether the model supports OpenAI's `json_schema` structured output mode. Models routed through OpenRouter always skip structured output since OpenRouter doesn't support the `json_schema` response format.

### Analysis Service (`src/lib/services/analysis.ts`)

1. Tries `json_schema` structured output first (if supported)
2. Falls back to prompt-based JSON generation with regex cleaning
3. Both paths validate the response against the Zod schema

### Chat Service (`src/lib/services/chat.ts`)

Non-streaming helper used by `sendChatMessage` server action. The streaming chat endpoint is at `POST /api/chat`.

### Streaming Chat (`POST /api/chat`)

Built with raw `openai.chat.completions.create({ stream: true })` and a `ReadableStream` response. The client reads chunks with `ReadableStream.getReader()`. This avoids the Vercel AI SDK's `useChat` / `streamText` which requires the Responses API format that OpenRouter doesn't support.

### Prompt Strategy

Both analysis and chat prompts include full context (resume text, job description, analysis results). System prompts instruct the model to be specific, direct, and reference actual content from the provided context.

## Key Design Decisions

1. **No auth**: Single demo user (`demo@hirepilot.dev`) is auto-created on first use. Server actions call `getDemoUserId()` instead of checking sessions.
2. **One API route**: Only `/api/chat` exists (for streaming). Everything else uses Server Actions.
3. **Manual streaming**: Raw `fetch` + `ReadableStream.getReader()` instead of `useChat` from `@ai-sdk/react`. The Vercel AI SDK's `useChat` v3 expects a JSON event stream format from the server, which is incompatible with the raw text streaming a direct OpenAI call produces.
4. **Tailwind v4 + shadcn**: Uses Tailwind CSS v4 with `@import "tailwindcss"` (no PostCSS config needed beyond `@tailwindcss/postcss`). Theme variables are defined as CSS custom properties with `@theme inline`.
5. **pnpm**: Project uses pnpm. `pnpm-workspace.yaml` exists for proper dependency resolution.
6. **Zod v4**: Schema validation uses Zod v4. The analysis schema is defined with `.describe()` annotations that serve as structured output field descriptions.
7. **pdf-parse v1**: Uses `pdf-parse` v1.1.1 with a custom type declaration since the package has no built-in types.

## Common Gotchas

- **OpenRouter + structured output**: OpenRouter's `/v1/chat/completions` doesn't support the `json_schema` response format. `supportsStructuredOutput()` returns `false` for any non-OpenAI base URL.
- **Chat history**: User messages are saved to DB before streaming starts. Assistant messages are saved after the stream completes. If the stream is interrupted, the assistant message is lost.
- **Score gauge SVG**: The colored arc uses `stroke-*` classes (not `bg-*`) — `bg-*` classes don't apply to SVG stroke.

## Next Steps for Production

- [ ] Add authentication (NextAuth.js or Clerk)
- [ ] Add file size limits and PDF validation
- [ ] Add rate limiting on the chat endpoint
- [ ] Add proper error handling for streaming interruptions
- [ ] Add tests (unit + E2E)
- [ ] Remove `pnpm-workspace.yaml` if not needed for monorepo
