import { motion, useReducedMotion } from 'framer-motion'
import Reveal from '../components/Reveal.jsx'

const TINTS = ['from-violet/35 to-volt/15', 'from-volt/30 to-violet/10', 'from-blush/25 to-violet/10', 'from-white/[0.06] to-white/[0.02]']

export default function FunFacts({ data }) {
  const reduce = useReducedMotion()
  const facts = data.funFacts.slice(0, 6)

  return (
    <div>
      <Reveal delay={0.05}>
        <p className="text-lg text-haze">Things your graph won’t tell you</p>
      </Reveal>
      <Reveal delay={0.15}>
        <h2 className="display mt-2 max-w-3xl text-[clamp(2.2rem,6.5vw,5rem)]">Fun facts about your year.</h2>
      </Reveal>

      <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {facts.map((f, i) => {
          const wide = i < 2
          return (
            <motion.li
              key={f.text}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.09, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className={`rounded-3xl border border-white/[0.08] bg-gradient-to-br p-4 sm:p-6 ${TINTS[i % TINTS.length]} ${
                wide ? 'col-span-2' : ''
              }`}
            >
              <p className={`display break-words ${wide ? 'text-[clamp(2.4rem,7vw,4rem)]' : 'text-[clamp(1.5rem,4vw,2.2rem)]'}`}>{f.big}</p>
              <p className={`mt-2 text-ink/75 ${wide ? 'text-base sm:text-lg' : 'text-[13px] sm:text-[15px]'}`}>{f.text}</p>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}
