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

Navigate to the server directory:
```bash
cd server
npm install
```

Set up your environment variables:
Create a `.env` file in the `/server` directory and add your database URL:
```env
DATABASE_URL="postgresql://johndoe:randompassword@localhost:5432/mydb?schema=public"
PORT=5000
GEMINI_API_KEY="your_gemini_api_key"
CLERK_SECRET_KEY="sk_test_..."
CLERK_PUBLISHABLE_KEY="pk_test_..."
```

Push the Prisma schema to the database and generate the client:
```bash
npx prisma db push
npx prisma generate
```

Run the development server:
```bash
npm run dev
```
*(The API will be available at http://localhost:5000)*

### 2. Frontend Setup

Navigate to the client directory:
```bash
cd client
npm install
```

Run the frontend development server:
```bash
npm run dev
```
*(The application will be available at http://localhost:3000)*

Optional frontend environment variables can be placed in `client/.env.local`:
```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
NEXT_PUBLIC_APP_DOMAIN="localhost:3000"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
```

## MVP Flow
- Visit `/dashboard` and sign in with Clerk.
- Upload a PDF resume. The backend parses it with Gemini (Google GenAI) structured output and saves it to PostgreSQL through Prisma.
- Review/edit the extracted content, choose a theme, then open the generated public portfolio URL.
- Public portfolios render at `/:username`, where `username` is the generated portfolio slug.
