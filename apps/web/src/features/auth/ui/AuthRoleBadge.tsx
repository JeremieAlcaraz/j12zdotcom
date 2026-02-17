import { useEffect, useState } from 'react'

type Role = 'user' | 'moderator' | 'admin' | string

function getRoleStyle(role: Role): { container: string; dot: string; label: string } {
  if (role === 'admin') {
    return {
      container: 'border-error/30 bg-error/10 text-error',
      dot: 'bg-error',
      label: 'Admin',
    }
  }

  if (role === 'moderator') {
    return {
      container: 'border-warning/30 bg-warning/10 text-warning',
      dot: 'bg-warning',
      label: 'Moderateur',
    }
  }

  return {
    container: 'border-base-300 bg-base-200 text-base-content/80',
    dot: 'bg-base-content/50',
    label: 'Utilisateur',
  }
}

export default function AuthRoleBadge() {
  const [role, setRole] = useState<Role | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadRole() {
      try {
        const response = await fetch('/api/me', {
          credentials: 'include',
          signal: controller.signal,
        })

        if (!response.ok) {
          setRole(null)
          return
        }

        const payload = (await response.json()) as {
          user?: { role?: string }
        }

        setRole(payload?.user?.role ?? 'user')
      } catch {
        setRole(null)
      }
    }

    void loadRole()
    return () => controller.abort()
  }, [])

  if (!role) return null

  const style = getRoleStyle(role)

  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold ${style.container}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  )
}
