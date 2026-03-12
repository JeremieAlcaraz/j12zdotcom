/**
 * Common utilities shared across the monorepo
 */

/**
 * Format a date to ISO string
 */
export function formatDate(date: Date = new Date()): string {
  return date.toISOString();
}

/**
 * Create a successful API response
 */
export function createSuccessResponse<T>(data: T) {
  return {
    success: true,
    data,
    timestamp: formatDate(),
  };
}

/**
 * Create an error API response
 */
export function createErrorResponse(message: string, code?: string) {
  return {
    success: false,
    error: {
      message,
      code,
    },
    timestamp: formatDate(),
  };
}

/**
 * Sleep utility for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Check if code is running in development mode
 */
export function isDev(): boolean {
  return process.env.NODE_ENV === "development";
}

/**
 * Check if code is running in production mode
 */
export function isProd(): boolean {
  return process.env.NODE_ENV === "production";
}
