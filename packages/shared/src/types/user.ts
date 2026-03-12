import { z } from "zod"

/**
 * User schema for CRUD operations
 */
export const UserCreateSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  email: z.string().email("Invalid email format"),
  role: z.enum(["user", "admin"]).optional(),
})

export const UserUpdateSchema = UserCreateSchema.partial()

export const UserSchema = UserCreateSchema.extend({
  id: z.string(),
  role: z.enum(["user", "admin"]),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type UserCreate = z.infer<typeof UserCreateSchema>
export type UserUpdate = z.infer<typeof UserUpdateSchema>
export type User = z.infer<typeof UserSchema>
