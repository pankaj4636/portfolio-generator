# Deployment & Custom Domains Guide

To push your Full-Stack SaaS into production and allow users to map their own custom domains (e.g., `theirname.com` -> your portfolio), follow this split deployment strategy.

## 1. Backend Deployment (Render / Railway)
Your Node.js/Express backend should be hosted on a persistent server platform like Render.
1. Connect your GitHub repo to Render and deploy as a **Web Service** with Root Directory `server`.
2. **Build Command:** `npm ci && npm run build && npx prisma db push`
3. **Start Command:** `node dist/index.js`
4. Add your Environment Variables:
   - `DATABASE_URL` (Your production PostgreSQL URL)
   - `GEMINI_API_KEY`
   - `CLERK_SECRET_KEY` (From your Clerk Dashboard)
   - `CLERK_PUBLISHABLE_KEY`
   - `NODE_ENV=production`
   - `CORS_ORIGIN` (your frontend URL, e.g. `https://yourapp.com`)
   - `APP_DOMAIN` (e.g. `yourapp.com`)
   - Optional: `GEMINI_MODEL` (default `gemini-3.5-flash`)
5. **Health Check Path:** `/health/ready`

## 2. Frontend Deployment (Vercel)
Vercel is the creator of Next.js and provides the absolute best hosting for it, especially for our Custom Domains feature.
1. Import your repository into Vercel and set the Root Directory to `client`.
2. Add your Environment Variables:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`
   - `NEXT_PUBLIC_API_URL` (Point this to your Render backend URL)
   - `NEXT_PUBLIC_APP_DOMAIN` (Your main app domain, e.g. `yourapp.com`)

## 3. Custom Domain Mapping Strategy
To allow a user to use `john.com` instead of `yourapp.com/john`, the app includes **Next.js Proxy** routing in `client/src/proxy.ts`.

### Step A: Vercel Project Domains
Your users will add a CNAME or A-record to their DNS provider pointing to your Vercel IP. You then use the [Vercel Domains API](https://vercel.com/docs/rest-api/endpoints#add-a-domain-to-a-project) to programmatically add `john.com` to your Vercel project when they configure it in your dashboard.

### Step B: Next.js Proxy (`client/src/proxy.ts`)
The proxy intercepts incoming custom-domain requests and rewrites them under the hood. Public portfolio pages never load Clerk, so they work on any domain:

```typescript
// The implemented proxy calls:
// GET /api/resume/portfolio/domain/:domain
// and rewrites a custom host to /:slug when a mapping exists.
```

This strategy ensures that when someone visits `john.com`, Next.js renders the content from your `src/app/[username]/page.tsx` route without changing the URL in the browser!
