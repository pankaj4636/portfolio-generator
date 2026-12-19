# Resume to Portfolio Generator

A full-stack SaaS application that transforms standard resumes into stunning interactive portfolios.

## Tech Stack
- **Frontend:** Next.js (App Router), React, Tailwind CSS, Framer Motion, TypeScript
- **Backend:** Node.js, Express, PostgreSQL, Prisma ORM, TypeScript

## Project Structure
- `/client` - Next.js frontend application
- `/server` - Node.js backend API

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL database

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env      # then fill in DATABASE_URL, CLERK_*, GEMINI_API_KEY
npx prisma db push        # create/update tables (also adds new columns safely)
npx prisma generate
npm run dev               # http://localhost:5000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Hot-reloading dev server |
| `npm run build` | `prisma generate` + compile TypeScript to `dist/` |
| `npm start` | Run the compiled server |
| `npm test` | 21 API/validation tests against a throwaway embedded PostgreSQL (no Clerk/Gemini keys needed) |
| `npm run typecheck` | Type-check only |

See [`server/.env.example`](server/.env.example) for all options (model, CORS, upload limits, rate limits).

#### API reference (`/api/resume`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/themes` | – | Available themes |
| POST | `/upload` | ✓ | Multipart field `resume` (PDF) → parses with Gemini, creates a portfolio (201) |
| GET | `/portfolios` | ✓ | Your portfolios (summary list) |
| GET | `/portfolio/:id` | owner | Full portfolio |
| PUT | `/portfolio/:id/data` | owner | `{ data }` – edited resume content (validated & sanitised) |
| PUT | `/portfolio/:id/theme` | owner | `{ theme }` |
| PUT | `/portfolio/:id/slug` | owner | `{ slug }` – change public URL |
| GET | `/slug-available/:slug` | ✓ | `{ available, reason? }` |
| PUT | `/portfolio/:id/domain` | owner | `{ domain }` (or `null` to remove) |
| PUT | `/portfolio/:id/publish` | owner | `{ isPublished }` |
| DELETE | `/portfolio/:id` | owner | Delete portfolio |
| GET | `/portfolio/slug/:slug` | – | Public portfolio (published only; counts a view unless `?track=0`) |
| GET | `/portfolio/domain/:domain` | – | `{ slug }` for custom-domain routing |

Health checks: `GET /health` (process) and `GET /health/ready` (database).

Errors are always JSON: `{ "error": "message" }` with a meaningful status (400 validation, 401, 403, 404, 409 conflict, 413 too large, 422 unreadable PDF, 429 rate-limited, 502/503 AI service).

### 2. Frontend Setup

```bash
cd client
npm install
cp .env.example .env.local   # then fill in the Clerk keys
npm run dev                  # http://localhost:3000
```

The frontend is Next.js 16 (App Router) + Tailwind CSS 4 + Clerk. Pages:

| Route | What it is |
| --- | --- |
| `/` | Landing page with a live theme switcher |
| `/dashboard` | Your portfolios, upload a new resume |
| `/dashboard/:id` | Editor: content form, theme picker and publish settings beside a live desktop/phone preview (Ctrl/Cmd+S saves) |
| `/:username` | Public portfolio (server-rendered, SEO metadata + JSON-LD, no Clerk on the page) |
| `/examples/:theme` | Example portfolio for each theme |

Themes: **Swiss** (`minimalist`), **Editorial**, **Blueprint** and **Neon** (`cyberpunk`). Each lives in `client/src/components/portfolio/themes/`.

Frontend environment variables go in `client/.env.local`:
```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
NEXT_PUBLIC_APP_DOMAIN="localhost:3000"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
```

## MVP Flow
- Visit `/dashboard` and sign in with Clerk.
- Upload a PDF resume. The backend parses it with Gemini (Google GenAI) structured output and saves it to PostgreSQL through Prisma.
- Review/edit the extracted content, choose a theme, then open the generated public portfolio URL.
- Public portfolios render at `/:username`, where `username` is the generated portfolio slug.
- Manage everything from the dashboard: change URL, connect a custom domain, publish/unpublish, see view counts, delete.
