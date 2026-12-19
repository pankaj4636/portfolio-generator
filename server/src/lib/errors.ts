export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Unexpected error';

/** Prisma unique-constraint violation (P2002), without importing Prisma runtime types. */
export const isUniqueViolation = (error: unknown) =>
  typeof error === 'object' && error !== null && (error as { code?: string }).code === 'P2002';
