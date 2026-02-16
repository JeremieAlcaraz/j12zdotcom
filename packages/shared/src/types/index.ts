import { z } from "zod";

/**
 * Common types shared across the monorepo
 */

// Re-export Item types
export * from "./item";

// Re-export User types
export * from "./user";

// Re-export Product types
export * from "./product";

// Re-export Article types
export * from "./article";

// Re-export User Profile UI types (separate from auth/domain User)
export {
  UserProfileSchema,
  type UserProfile,
  MenuItemSchema,
  type MenuItem,
} from "./user-profile";

// Example: API Response wrapper
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z
    .object({
      message: z.string(),
      code: z.string().optional(),
    })
    .optional(),
  timestamp: z.string().datetime(),
});

export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
  timestamp: string;
};

// Example: Pagination
export const PaginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  total: z.number().int().nonnegative().optional(),
});

export type Pagination = z.infer<typeof PaginationSchema>;

// Example: Common entity fields
export const TimestampsSchema = z.object({
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Timestamps = z.infer<typeof TimestampsSchema>;
