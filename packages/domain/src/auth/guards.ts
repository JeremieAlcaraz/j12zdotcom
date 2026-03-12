import { RolePermissions, type PermissionAction, type Resource, type Role } from "./types"

/**
 * Check if a role can perform an action on a resource.
 */
export function hasPermission<R extends Resource>(
  role: Role,
  resource: R,
  action: PermissionAction<R>
): boolean {
  const allowedActions = RolePermissions[role][resource]

  if (!allowedActions) {
    return false
  }

  return allowedActions.includes(action)
}

export function canRead<R extends Resource>(role: Role, resource: R): boolean {
  return hasPermission(role, resource, "read")
}

export function canCreate<R extends Resource>(role: Role, resource: R): boolean {
  return hasPermission(role, resource, "create")
}

export function canUpdate<R extends Resource>(role: Role, resource: R): boolean {
  return hasPermission(role, resource, "update")
}

export function canDelete<R extends Resource>(role: Role, resource: R): boolean {
  return hasPermission(role, resource, "delete")
}
