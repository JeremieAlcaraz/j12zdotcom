import { useEffect, useState } from 'react'

type Role = 'user' | 'moderator' | 'admin' | string

function roleClassName(role: Role): string {
  if (role === 'admin') return 'badge-error'
  if (role === 'moderator') return 'badge-warning'
  return 'badge-neutral'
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

  return (
    <span className={`badge badge-sm uppercase tracking-wide ${roleClassName(role)}`}>
      {role}
    </span>
  )
}
