# PaheliPrep

PaheliPrep turns study notes into a personal learning workspace. Upload or paste notes, review extracted concepts with AI-generated explanations, practise with adaptive puzzles, and ask the Study Companion for help at any point.

## Features

- **Study library:** Browse your uploaded note sets, see their processing status and page count, open extracted topics and concepts, or delete a note set and its related study data.
- **Flexible note input:** Upload PDF, Markdown (`.md`), or plain text (`.txt`) files up to 10 MB, or paste notes directly. Text input must contain at least 40 characters; extracted or pasted text is limited to 100,000 characters.
- **Concept extraction:** Uploaded notes are divided into study material and sent to the configured AI provider to extract topics and concepts, summaries, key points, and source context.
- **Learn mode:** Read generated explanations in Intuitive, Deep Dive, or Analogy styles. Markdown headings, lists, emphasis, inline code, and code blocks are rendered as a formatted preview.
- **Practice challenges:** Generate multiple choice, fill in the blank, order the steps, match pairs, and spot the bug puzzles. Answers are graded on the server so answer keys are not sent to the browser. Puzzle generation uses a notes-based multiple-choice fallback when the AI provider is unavailable or rate limited.
- **Adaptive practice:** Challenge results update topic difficulty and mastery data. The Progress page shows average mastery, concepts practised, and reviews due.
- **AI Study Companion:** Ask questions or use quick actions for hints, simpler explanations, examples, rules, and recaps. In a challenge, the companion can also use the active concept and the learner’s last attempt.
- **Accounts and data controls:** Sign in with Google or email/password; your notes and progress are private to your account. Export or delete your data from Settings.
- **Responsive interface:** The app uses a navigation sidebar on larger screens and a bottom navigation bar on small screens.

## Main pages

| Page                                        | What you can do                                   |
| ------------------------------------------- | ------------------------------------------------- |
| `/`                                         | Upload a note file or paste notes                 |
| `/study`                                    | View and manage the study library                 |
| `/study/[documentId]`                       | Browse extracted topics and concepts              |
| `/study/[documentId]/[conceptId]`           | Read a concept explanation and key points         |
| `/study/[documentId]/[conceptId]/challenge` | Practise the concept with a puzzle and companion  |
| `/progress`                                 | Review mastery and spaced-repetition status       |
| `/auth`                                     | Create an account, sign in, or sign out               |
| `/settings`                                 | Change theme, export data, or delete your study data  |

## Tech stack

- Next.js 16 App Router and React 19
- TypeScript and Tailwind CSS 4
- Supabase Auth, Postgres with Row Level Security, and Realtime upload job updates
- Configurable AI providers: Gemini, OpenAI, Anthropic, or OpenRouter
- Zod validation and Vitest test suite

## Getting started

### Requirements

- Node.js compatible with the installed Next.js version
- A Supabase project with Google OAuth configured (email/password is also available)
- An API key for one supported AI provider

### Configure environment variables

Create `.env.local` in the project root. Use API keys here, not a Postgres connection string:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_SIDE_SECRET_OR_SERVICE_ROLE_KEY
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=YOUR_OPENROUTER_API_KEY
OPENROUTER_MODEL=YOUR_OPENROUTER_MODEL_ID
```

`AI_PROVIDER` accepts `gemini`, `openai`, `anthropic`, or `openrouter`. Add the matching server key (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `OPENROUTER_API_KEY`). The OpenRouter model setting is only needed when using OpenRouter. `NEXT_PUBLIC_APP_URL` is optional.

The Supabase URL and public key support browser sign-in and upload progress updates. Authenticated app queries use the signed-in user's session and are restricted by Row Level Security. `SUPABASE_SERVICE_ROLE_KEY` is server-only and is used for rate limits and private puzzle answer keys. Never expose it in a `NEXT_PUBLIC_` variable or commit `.env.local`.

To enable Google sign-in, configure the Google provider in Supabase Authentication with your Google OAuth client ID and secret. Add `http://localhost:3000/auth/callback` and your deployed app's `/auth/callback` URL to Supabase's allowed redirect URLs. In Google Cloud, set the Supabase project's callback URL as an authorized redirect URI.

### Set up the database

Apply the SQL migrations in `supabase/migrations/` to the same Supabase project configured above, in timestamp order. The initial migration creates user-scoped tables and RLS policies; later migrations grant the server access to private puzzle answer keys and rate-limit records.

If the initial schema is already installed, still apply any newer migration that has not yet been run. In particular, `20261223010000_grant_service_role_puzzle_keys.sql` is required for puzzle generation and grading.
Apply `20261225000000_auth_service_access.sql` to grant the server role the permissions needed for rate limits and puzzle answer keys.

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Restart the dev server after changing `.env.local`.

## Available scripts

```bash
npm run dev          # Start the development server
npm run build        # Create a production build
npm run start        # Serve the production build
npm run lint         # Run ESLint
npm run typecheck    # Check TypeScript types
npm test             # Run the Vitest suite
npm run format:check # Check formatting with Prettier
```

## Data and AI notes

PaheliPrep uses Supabase email/password accounts and Row Level Security to keep study data scoped to each signed-in user. Uploads and selected concept context are sent to the configured AI provider for concept extraction, explanations, puzzles, or companion responses. Review that provider’s data handling terms before using sensitive material.

Puzzle answer keys are stored separately from puzzle content and are not returned by the puzzle-generation API. The service role key must be valid and have the permissions granted by the Supabase migration. AI provider rate limits can affect explanations and puzzle generation; when puzzle generation is rate limited or returns unusable data, the app attempts a simpler notes-based multiple-choice puzzle.


## Architecture

PaheliPrep is a Next.js application hosted on Vercel. It uses Supabase for authentication and data, and OpenRouter for all AI features.

```mermaid
flowchart LR
  A[Browser] --> B[Next.js app on Vercel]
  B --> C[(Supabase: Auth, Postgres, Realtime)]
  B --> D[OpenRouter API]
```

### How a request flows

1. The user signs in through Supabase Auth (email/password).
2. The user uploads or pastes notes. The server checks the file type, size and text length.
3. The server sends the note text to the AI provider through OpenRouter to extract topics and concepts. Results are saved in Supabase Postgres, and upload progress is shown live through Supabase Realtime.
4. In Learn mode, the server generates explanations in Intuitive, Deep Dive or Analogy style.
5. In Challenge mode, the server generates a puzzle and stores its answer key in a separate private table. The browser never receives the answer. Answers are graded on the server, and the result updates the user's mastery data.
6. The Study Companion chatbot sends the user's question, the current concept, the active puzzle, and the last attempt to OpenRouter, so its replies match what the user is working on.

### Data and security

- Row Level Security in Supabase makes sure each user can only read and change their own data.
- The service role key is used only on the server for rate limits and private answer keys.
- If the AI provider is unavailable or rate limited, the app falls back to a simpler multiple-choice puzzle and a local context-aware companion response.

## Deployment

- **Application:** Vercel, connected to this GitHub repository.
- **Database and authentication:** Supabase, with the SQL files in `supabase/migrations/` applied in order.
- **Environment variables set on Vercel:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_PROVIDER=openrouter`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`.
- **Live URL:** https://paheli-prep.vercel.app/
