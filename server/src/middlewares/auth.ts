import { clerkClient, clerkMiddleware, getAuth } from '@clerk/express';
import type { Request, RequestHandler } from 'express';
import { HttpError } from '../lib/errors';

export interface AuthProfile {
  email?: string;
  name?: string;
}

/** Abstraction over the auth provider so routes can be tested without real Clerk tokens. */
export interface AuthProvider {
  /** Global middleware that inspects the request (does not reject). */
  middleware: RequestHandler;
  /** Returns the external (Clerk) user id, or null when not signed in. */
  getUserId: (req: Request) => string | null;
  /** Looks up profile details for a user the first time we see them. */
  getProfile: (userId: string) => Promise<AuthProfile>;
}

export const clerkAuthProvider = (): AuthProvider => ({
  // Replaces the deprecated @clerk/clerk-sdk-node (end-of-life) with @clerk/express.
  middleware: clerkMiddleware(),
  getUserId: (req) => getAuth(req).userId ?? null,
  getProfile: async (userId) => {
    try {
      const user = await clerkClient.users.getUser(userId);
      const primary =
        user.emailAddresses.find((address) => address.id === user.primaryEmailAddressId) ??
        user.emailAddresses[0];
      const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || undefined;
      return { email: primary?.emailAddress, name: name ?? undefined };
    } catch (error) {
      console.warn('Could not fetch Clerk profile for', userId, error);
      return {};
    }
  }
});

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      clerkUserId?: string;
    }
  }
}

/** Rejects with a JSON 401 (Clerk's own requireAuth() redirects, which is wrong for an API). */
export const requireUser =
  (provider: AuthProvider): RequestHandler =>
  (req, _res, next) => {
    const userId = provider.getUserId(req);
    if (!userId) {
      next(new HttpError(401, 'Unauthenticated. Please sign in.'));
      return;
    }
    req.clerkUserId = userId;
    next();
  };
