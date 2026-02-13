/**
 * Shared HTTP Layer
 *
 * Barrel export for HTTP client and error handling utilities
 */

export { api } from './coreClient';
export { HttpError, throwIfNotOk, parseApiResponse } from './errors';
