/**
 * HTTP Error Handling
 *
 * Utilities for handling HTTP errors and API responses
 */

/**
 * Custom HTTP Error class
 */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public response?: Response,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/**
 * Check if a response is successful, throw if not
 */
export async function throwIfNotOk(response: Response): Promise<Response> {
  if (!response.ok) {
    const text = await response.text();
    throw new HttpError(
      response.status,
      `API returned ${response.status}: ${text.substring(0, 200)}`,
      response,
    );
  }
  return response;
}

/**
 * Parse API response with error handling
 */
export async function parseApiResponse<T>(response: Response): Promise<T> {
  await throwIfNotOk(response);
  return response.json();
}
