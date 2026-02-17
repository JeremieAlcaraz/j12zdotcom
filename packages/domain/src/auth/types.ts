/**
 * RBAC domain types.
 *
 * This module is intentionally framework-agnostic and can be reused by any
 * transport layer (HTTP, workers, jobs).
 */

export type Role = "user" | "moderator" | "admin"

export type Permission = {
  items: "read" | "create" | "update" | "delete"
  users: "read" | "create" | "update" | "delete"
  products: "read" | "create" | "update" | "delete"
  articles: "read" | "create" | "update" | "delete"
}

export type Resource = keyof Permission
export type PermissionAction<R extends Resource = Resource> = Permission[R]

export type RolePermissionsMap = Record<
  Role,
  Partial<{ [R in Resource]: PermissionAction<R>[] }>
>

export const RolePermissions = {
  user: {
    items: ["read"],
    products: ["read"],
    articles: ["read"],
  },
  moderator: {
    items: ["read", "create", "update"],
    products: ["read"],
    articles: ["read", "create", "update"],
  },
  admin: {
    items: ["read", "create", "update", "delete"],
    users: ["read", "create", "update", "delete"],
    products: ["read", "create", "update", "delete"],
    articles: ["read", "create", "update", "delete"],
  },
} as const satisfies RolePermissionsMap
