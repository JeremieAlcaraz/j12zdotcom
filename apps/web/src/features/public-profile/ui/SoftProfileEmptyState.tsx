type SoftProfileEmptyStateProps = {
  title: string
  description: string
}

export default function SoftProfileEmptyState({ title, description }: SoftProfileEmptyStateProps) {
  return (
    <div className="soft-profile-empty-state rounded-[1.75rem] p-5 text-sm shadow-sm">
      <p className="font-serif text-lg font-medium">{title}</p>
      <p className="mt-2 leading-relaxed">{description}</p>
    </div>
  )
}
