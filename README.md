# Frontier Quality Gate

An AI-powered quality gate for presentations. Upload a PDF, configure review criteria, and get a structured review from an LLM.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS
- LangChain (`@langchain/anthropic`) with Claude as the reviewer
- Claude's native PDF document input (no manual text extraction required)

## How it works

1. The user uploads a PDF and supplies context: audience, goal, and a list of named criteria with descriptions.
2. The Next.js API route (`/api/review`) forwards the PDF and a structured prompt to Claude via LangChain.
3. The model returns a structured review (`overall_verdict`, `overall_score`, per-criterion findings, recommendations) using `withStructuredOutput` against a Zod schema.

## Setup

```bash
cp .env.example .env.local
# put your ANTHROPIC_API_KEY in .env.local
npm install
npm run dev
```

Then open http://localhost:3000.

## Customising the prompt

The system prompt and prompt builder live in `lib/review.ts`. Criteria entered by the user become the custom context attached to the prompt.
