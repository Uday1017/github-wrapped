import { useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { sparkle } from '../utils/sound.js'
import { Lock } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'

export default function Achievements({ data }) {
  const reduce = useReducedMotion()
  const list = [...data.achievements].sort((a, b) => Number(b.ok) - Number(a.ok))
  const unlocked = list.filter((a) => a.ok).length

  // One chime per unlocked badge, timed with the badges popping in.
  useEffect(() => {
    const t = setTimeout(() => sparkle(Math.max(unlocked, 3), { gap: 0.05 }), 350)
    return () => clearTimeout(t)
  }, [unlocked])

  return (
    <div>
      <Reveal delay={0.05}>
        <p className="text-lg text-haze">Badges earned in {data.year}</p>
      </Reveal>
      <Reveal delay={0.15} className="flex flex-wrap items-end gap-x-5 gap-y-2">
        <h2 className="display mt-2 text-[clamp(3.2rem,11vw,6.5rem)] leading-[0.85]">
          <span className="text-gradient">{unlocked}</span>
          <span className="text-white/25">/{list.length}</span>
        </h2>
        <p className="mb-2 max-w-xs font-display text-lg font-semibold sm:text-xl">achievements unlocked</p>
      </Reveal>

      <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {list.map((a, i) => (
          <motion.li
            key={a.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35 + i * 0.05, type: 'spring', stiffness: 180, damping: 18 }}
            className={`relative overflow-hidden rounded-2xl border p-3 sm:p-3.5 ${
              a.ok ? 'border-violet/40 bg-gradient-to-br from-violet/25 to-volt/10' : 'border-white/[0.06] bg-white/[0.025]'
            }`}
          >
            <div className="flex items-start justify-between">
              <span className={`text-2xl sm:text-3xl ${a.ok ? '' : 'opacity-30 grayscale'}`} aria-hidden>
                {a.emoji}
              </span>
              {!a.ok && <Lock className="h-3.5 w-3.5 text-white/30" aria-label="Locked" />}
            </div>
            <p className={`mt-2 font-display text-[13px] font-bold sm:text-sm ${a.ok ? 'text-ink' : 'text-ink/45'}`}>{a.title}</p>
            <p className={`mt-0.5 text-[12px] leading-snug sm:text-[13px] ${a.ok ? 'text-ink/70' : 'text-haze/70'}`}>
              {a.known ? a.desc : 'Data not available'}
            </p>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
