import { z } from 'zod'

export const UserCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email format'),
  role: z.enum(['user', 'moderator', 'admin']).optional(),
  image: z.string().min(1).nullable().optional(),
})

export const UserUpdateSchema = UserCreateSchema.partial()
