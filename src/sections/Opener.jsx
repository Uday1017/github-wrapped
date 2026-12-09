import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import PixelYear from '../components/PixelYear.jsx'
import Avatar from '../components/Avatar.jsx'
import Reveal from '../components/Reveal.jsx'
import { useViewport } from '../hooks/useViewport.js'

export default function Opener({ data, goTo }) {
  const { w } = useViewport()
  const reduce = useReducedMotion()
  const cell = w < 380 ? 10 : w < 640 ? 12 : w < 1024 ? 20 : 26
  const first = data.profile.name.split(' ')[0]

  return (
    <div className="flex flex-col items-center text-center">
      <Reveal delay={0} className="flex items-center gap-3">
        <Avatar src={data.profile.avatar} name={data.profile.name} size={44} />
        <span className="font-mono text-[15px] text-ink/80">@{data.profile.login}</span>
      </Reveal>

      <div className="mt-10">
        <PixelYear value={data.year} cell={cell} gap={w < 640 ? 2.5 : 5} />
      </div>

      <Reveal delay={0.9}>
        <h1 className="display mt-10 max-w-3xl text-[clamp(2rem,6vw,4.4rem)]">
          {first}, your year in code is ready.
        </h1>
      </Reveal>
      <Reveal delay={1.05}>
        <p className="mx-auto mt-4 max-w-md text-[17px] text-ink/70">
          Twelve chapters, built from your public GitHub activity. Swipe, tap or press → to move through them.
        </p>
      </Reveal>
      <Reveal delay={1.2}>
        <motion.button
          onClick={() => goTo(1)}
          className="btn-primary mt-8"
          animate={reduce ? {} : { boxShadow: ['0 0 0 0 rgba(157,77,255,0.6)', '0 0 0 14px rgba(157,77,255,0)'] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        >
          Start my Wrapped <ArrowRight className="h-4 w-4" aria-hidden />
        </motion.button>
      </Reveal>
    </div>
  )
}
