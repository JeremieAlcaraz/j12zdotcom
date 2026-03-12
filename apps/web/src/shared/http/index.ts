/**
 * Shared HTTP Layer
 *
 * Barrel export for HTTP client and error handling utilities
 */

export { api } from './coreClient';
export { coreServerApi, createCoreServerClient } from './coreServerClient';
export { bffClient } from './bffClient';
export { HttpError, throwIfNotOk, parseApiResponse } from './errors';
