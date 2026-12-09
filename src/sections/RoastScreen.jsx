import { motion, useReducedMotion } from 'framer-motion'
import { Flame, Heart } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'

function Column({ title, icon: Icon, lines, tone, baseDelay }) {
  const reduce = useReducedMotion()
  const roast = tone === 'roast'
  return (
    <div>
      <h3 className="flex items-center gap-2 font-display text-lg font-bold">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{ background: roast ? 'linear-gradient(135deg,#FF7AC6,#FF8A4C)' : 'linear-gradient(135deg,#9D4DFF,#2E7BFF)' }}
        >
          <Icon className="h-4 w-4 text-white" aria-hidden />
        </span>
        {title}
      </h3>
      <ul className="mt-4 space-y-3">
        {lines.map((line, i) => (
          <motion.li
            key={line}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, rotate: roast ? -1.5 : 1.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: baseDelay + i * 0.18, type: 'spring', stiffness: 140, damping: 16 }}
            className={`rounded-2xl border p-4 text-[15px] leading-relaxed sm:text-base ${
              roast ? 'border-blush/25 bg-blush/[0.07]' : 'border-violet/25 bg-violet/[0.08]'
            }`}
          >
            {line}
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

export default function RoastScreen({ data }) {
  return (
    <div>
      <Reveal delay={0.05}>
        <p className="text-lg text-haze">Your profile, reviewed with love</p>
      </Reveal>
      <Reveal delay={0.15}>
        <h2 className="display mt-2 max-w-4xl text-[clamp(2rem,5.5vw,4.2rem)]">The roast, and the redemption.</h2>
      </Reveal>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <Column title="The roast" icon={Flame} lines={data.roast.roasts} tone="roast" baseDelay={0.4} />
        <Column title="The redemption" icon={Heart} lines={data.roast.compliments} tone="love" baseDelay={0.9} />
      </div>
      <Reveal delay={1.4}>
        <p className="mt-6 text-xs text-haze">All jokes come from your real public stats. No AI, no hard feelings.</p>
      </Reveal>
    </div>
  )
}
