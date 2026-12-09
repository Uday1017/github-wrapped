import { motion } from 'framer-motion'

// Story progress drawn as a row of contribution cells: past = lit, current = glowing, future = empty.
export default function ProgressBar({ total, index, onJump, labels = [] }) {
  return (
    <nav aria-label="Wrapped chapters" className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => {
        const state = i < index ? 'past' : i === index ? 'current' : 'future'
        return (
          <button
            key={i}
            type="button"
            onClick={() => onJump(i)}
            aria-label={`Go to ${labels[i] || `screen ${i + 1}`}`}
            aria-current={state === 'current' ? 'step' : undefined}
            className="group relative h-6 flex-1 sm:h-7"
          >
            <span className="absolute inset-x-0 top-1/2 block h-[7px] -translate-y-1/2 overflow-hidden rounded-[3px] bg-white/10">
              <motion.span
                className="absolute inset-y-0 left-0 block rounded-[3px]"
                initial={false}
                animate={{
                  width: state === 'future' ? '0%' : '100%',
                  backgroundColor: state === 'current' ? '#d9b8ff' : '#9d4dff',
                }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                style={{ boxShadow: state === 'current' ? '0 0 14px rgba(196,155,255,0.9)' : 'none' }}
              />
            </span>
          </button>
        )
      })}
    </nav>
  )
}
