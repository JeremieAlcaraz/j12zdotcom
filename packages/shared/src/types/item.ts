import { z } from "zod";

/**
 * Item schema for CRUD example
 */
export const ItemCreateSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  description: z.string().optional(),
  quantity: z.number().int().positive().default(1),
});

export const ItemUpdateSchema = ItemCreateSchema.partial();

export const ItemSchema = ItemCreateSchema.extend({
  id: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ItemCreate = z.infer<typeof ItemCreateSchema>;
export type ItemUpdate = z.infer<typeof ItemUpdateSchema>;
export type Item = z.infer<typeof ItemSchema>;
