import { CircleSlash } from 'lucide-react'

// Shown when GitHub doesn't expose a metric. We never invent numbers.
export default function Unavailable({ title = 'Not available', children, className = '' }) {
  return (
    <div className={`panel flex items-start gap-3 rounded-2xl p-4 text-left ${className}`}>
      <CircleSlash className="mt-0.5 h-5 w-5 shrink-0 text-haze" aria-hidden />
      <div>
        <p className="font-medium text-ink">{title}</p>
        {children && <p className="mt-1 text-sm text-haze">{children}</p>}
      </div>
    </div>
  )
}
