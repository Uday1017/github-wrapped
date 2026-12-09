// GitHub avatar with a gradient ring; falls back to initials (used by Demo Mode).
export default function Avatar({ src, name = '', size = 96, ring = true, className = '' }) {
  const initials = name
    .split(/[\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')

  return (
    <div
      className={`relative shrink-0 rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        padding: ring ? Math.max(2, size * 0.035) : 0,
        background: ring ? 'conic-gradient(from 200deg, #9D4DFF, #2E7BFF, #FF7AC6, #9D4DFF)' : 'transparent',
      }}
    >
      {src ? (
        <img
          src={src}
          alt={`${name} avatar`}
          crossOrigin="anonymous"
          className="h-full w-full rounded-full bg-coal object-cover"
          draggable={false}
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center rounded-full font-display font-bold text-white"
          style={{ background: 'linear-gradient(135deg, #3b1f6e, #14121B 60%, #1b2f66)', fontSize: size * 0.34 }}
        >
          {initials || '?'}
        </div>
      )}
    </div>
  )
}
