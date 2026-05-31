type SoftProfileEmptyStateProps = {
  title: string
  description: string
}

export default function SoftProfileEmptyState({ title, description }: SoftProfileEmptyStateProps) {
  return (
    <div className="rounded-[1.75rem] border border-[#eeebe3] bg-white/70 p-5 text-sm text-[#6b6b6b] shadow-sm">
      <p className="font-serif text-lg font-medium text-[#2d3a31]">{title}</p>
      <p className="mt-2 leading-relaxed">{description}</p>
    </div>
  )
}
