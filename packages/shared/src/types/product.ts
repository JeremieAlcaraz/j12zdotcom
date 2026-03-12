import { z } from "zod"

/**
 * Product schema for CRUD operations
 */
export const ProductCreateSchema = z.object({
  name: z.string().min(1, "Name is required").max(200, "Name too long"),
  priceCents: z.number().int().min(0, "Price cannot be negative"),
  description: z.string().optional(),
  sku: z.string().optional(),
})

export const ProductUpdateSchema = ProductCreateSchema.partial()

export const ProductSchema = ProductCreateSchema.extend({
  id: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type ProductCreate = z.infer<typeof ProductCreateSchema>
export type ProductUpdate = z.infer<typeof ProductUpdateSchema>
export type Product = z.infer<typeof ProductSchema>
