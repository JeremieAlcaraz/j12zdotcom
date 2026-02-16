/**
 * Item domain exports
 */

export type { Item, CreateItemInput, UpdateItemInput } from "./item.types"
export type { ItemRepository } from "./item.repo"
export { makeItemService, type ItemService, type ItemServiceDeps } from "./item.service"
