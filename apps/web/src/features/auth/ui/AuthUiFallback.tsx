import type { ReactNode } from 'react'

interface AuthUiFallbackProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export default function AuthUiFallback({
  title,
  description = "L'interface d'authentification est temporairement indisponible.",
  action,
  className = '',
}: AuthUiFallbackProps) {
  return (
    <div className={`card border border-base-300 bg-base-100 shadow-sm ${className}`}>
      <div className="card-body gap-2">
        <h2 className="card-title text-base">{title}</h2>
        <p className="text-sm text-base-content/70">{description}</p>
        {action ? <div className="card-actions mt-1">{action}</div> : null}
      </div>
    </div>
  )
}
