/**
 * Product domain exports
 */

export type { Product, CreateProductInput, UpdateProductInput } from "./product.types"
export type { ProductRepository } from "./product.repo"
export { makeProductService, type ProductService, type ProductServiceDeps } from "./product.service"
