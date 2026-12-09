import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Reveal from '../components/Reveal.jsx'
import { drumroll } from '../utils/sound.js'

const ROLL = 1.3 // seconds of build-up before the reveal

export default function CodingPersonality({ data }) {
  const p = data.personality
  const reduce = useReducedMotion()
  const [g1, g2] = p.gradient
  const [revealed, setRevealed] = useState(false)

  // Drum roll, then the reveal lands on the crash.
  useEffect(() => {
    const start = setTimeout(() => drumroll(ROLL), 150)
    const done = setTimeout(() => setRevealed(true), 150 + ROLL * 1000 + 50)
    return () => {
      clearTimeout(start)
      clearTimeout(done)
    }
  }, [])

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr),minmax(0,1.1fr)]">
      <div className="flex justify-center">
        <div className="relative aspect-square w-[min(56vw,230px)] sm:w-[min(60vw,320px)]">
          <AnimatePresence mode="wait">
            {!revealed ? (
              <motion.div
                key="mystery"
                className="absolute inset-0 flex items-center justify-center rounded-[38%] border border-white/15 bg-gradient-to-br from-white/[0.08] to-white/[0.02]"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={
                  reduce
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 1, scale: [1, 1.03, 1], rotate: [0, -2.5, 2.5, -3.5, 3.5, -4.5, 4.5, 0] }
                }
                exit={{ opacity: 0, scale: 1.25, filter: 'blur(8px)', transition: { duration: 0.18 } }}
                transition={{ duration: ROLL, ease: 'easeIn' }}
              >
                <span className="display text-[clamp(4rem,16vw,7rem)] text-white/60">?</span>
              </motion.div>
            ) : (
              <motion.div
                key="badge"
                className="absolute inset-0"
                initial={reduce ? { opacity: 0 } : { rotate: -12, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 170, damping: 12 }}
              >
                <div className="absolute inset-0 rounded-[38%] blur-2xl" style={{ background: `linear-gradient(135deg, ${g1}, ${g2})`, opacity: 0.55 }} />
                <div
                  className="relative flex h-full w-full flex-col items-center justify-center rounded-[38%] border border-white/20"
                  style={{ background: `linear-gradient(145deg, ${g1}, ${g2})` }}
                >
                  <span className="text-[clamp(4rem,18vw,8rem)] leading-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.35)]" aria-hidden>
                    {p.badge}
                  </span>
                  <span className="mt-3 rounded-full bg-black/25 px-3 py-1 font-mono text-xs text-white/90">
                    {data.profile.login} · {data.year}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="text-center lg:text-left" aria-live="polite">
        <Reveal delay={0.1}>
          <p className="text-lg text-haze">Your coding personality is</p>
        </Reveal>
        {!revealed ? (
          <div className="mt-4 flex justify-center gap-2 lg:justify-start" aria-label="Revealing">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-3 w-3 rounded-[3px] bg-violet-soft"
                animate={{ opacity: [0.2, 1, 0.2], y: [0, -6, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
              />
            ))}
          </div>
        ) : (
          <>
            <Reveal delay={0.05}>
              <h2 className="display mt-2 text-[clamp(2.2rem,6vw,4.4rem)]">{p.title}</h2>
            </Reveal>
            <Reveal delay={0.25}>
              <p className="mx-auto mt-4 max-w-xl text-[17px] text-ink/80 lg:mx-0">{p.description}</p>
              <p className="mx-auto mt-4 max-w-xl font-display text-lg font-medium text-violet-soft lg:mx-0">“{p.tagline}”</p>
            </Reveal>
            <Reveal delay={0.4} className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start">
              {p.evidence.map((e) => (
                <span key={e} className="chip text-[13px]">
                  {e}
                </span>
              ))}
            </Reveal>
            {p.runnersUp.length > 0 && (
              <Reveal delay={0.5}>
                <p className="mt-3 text-sm text-haze">Close runners-up: {p.runnersUp.join(' and ')}</p>
              </Reveal>
            )}
          </>
        )}
      </div>
    </div>
  )
}
