import { z } from "zod"

/**
 * User profile schema for UI components
 */
export const UserProfileSchema = z.object({
  userId: z.string(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  avatarUrl: z.string().url("Invalid avatar URL"),
  status: z.enum(["online", "offline", "away", "busy"]).default("offline"),
})

export type UserProfile = z.infer<typeof UserProfileSchema>

/**
 * Menu item schema for dropdown menu
 */
export const MenuItemSchema = z.object({
  label: z.string().min(1, "Label is required"),
  icon: z.string().optional(),
  variant: z.enum(["default", "danger"]).default("default"),
  highlight: z.boolean().default(false),
})

export type MenuItem = z.infer<typeof MenuItemSchema>
