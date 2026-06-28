import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';
import type { RequestHandler } from 'express';

// This middleware checks for a valid Clerk JWT in the Authorization header
// and populates req.auth with the user's details.
export const requireAuth = ClerkExpressRequireAuth() as unknown as RequestHandler;
