export default function ReviewPhoto({ name, avatar }: { name?: string; avatar?: string }) {
  const initials = (name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join('')
  return (
    <div className="review-photo">
      {avatar ? <img src={avatar} alt="Ta photo" referrerPolicy="no-referrer" /> : <span aria-hidden="true">{initials}</span>}
    </div>
  )
}
