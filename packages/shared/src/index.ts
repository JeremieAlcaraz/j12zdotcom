/**
 * @jeremie/shared - Shared types and utilities
 *
 * This package provides common types (Zod schemas) and utilities
 * used across the monorepo (core, web, auth, etc.)
 */

// Re-export base types (composable building blocks)
export * from "./base";

// Re-export Telegram Events channel config helpers
export * from "./telegram-events";

// Re-export types
export * from "./types/index";

// Re-export utils
export * from "./utils/index";
