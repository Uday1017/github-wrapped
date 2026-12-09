import { motion, useReducedMotion } from 'framer-motion'
import { Sunrise, Sun, Sunset, Moon } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import Unavailable from '../components/Unavailable.jsx'
import { hourLabel } from '../utils/achievements.js'

const PERIODS = [
  { key: 'morning', label: 'Morning', range: '5am–12pm', hours: [5, 6, 7, 8, 9, 10, 11], icon: Sunrise, color: '#FFB347' },
  { key: 'afternoon', label: 'Afternoon', range: '12pm–5pm', hours: [12, 13, 14, 15, 16], icon: Sun, color: '#5EE6C9' },
  { key: 'evening', label: 'Evening', range: '5pm–10pm', hours: [17, 18, 19, 20, 21], icon: Sunset, color: '#FF7AC6' },
  { key: 'night', label: 'Night', range: '10pm–5am', hours: [22, 23, 0, 1, 2, 3, 4], icon: Moon, color: '#9D4DFF' },
]

const TITLES = {
  morning: ['Early bird', 'Your best ideas arrive with the first coffee.'],
  afternoon: ['Daylight coder', 'You build when the sun is high and the meetings are done.'],
  evening: ['Golden-hour builder', 'Dinner, then deploy. Evenings are your zone.'],
  night: ['Midnight coder', 'The quieter the world gets, the louder your keyboard.'],
}

function Clock({ hours, peak }) {
  const reduce = useReducedMotion()
  const max = Math.max(...hours, 1)
  const size = 340
  const c = size / 2
  const inner = 70
  const maxLen = 70
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-auto w-full max-w-[420px]" role="img" aria-label={`Activity by hour. Peak at ${hourLabel(peak)}.`}>
      <circle cx={c} cy={c} r={inner - 8} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" />
      {[0, 6, 12, 18].map((h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2
        return (
          <text key={h} x={c + Math.cos(a) * (inner + maxLen + 18)} y={c + Math.sin(a) * (inner + maxLen + 18) + 4} textAnchor="middle" fontSize="12" fill="#8D8A9A">
            {hourLabel(h)}
          </text>
        )
      })}
      {hours.map((v, h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2
        const len = 6 + (v / max) * maxLen
        const x1 = c + Math.cos(a) * inner
        const y1 = c + Math.sin(a) * inner
        const x2 = c + Math.cos(a) * (inner + len)
        const y2 = c + Math.sin(a) * (inner + len)
        const isPeak = h === peak
        return (
          <motion.line
            key={h}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={isPeak ? '#d9b8ff' : h >= 22 || h < 5 ? '#9D4DFF' : '#2E7BFF'}
            strokeOpacity={isPeak ? 1 : 0.45 + (v / max) * 0.55}
            strokeWidth={8}
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 0.3 + h * 0.04, duration: 0.6 }}
            style={isPeak ? { filter: 'drop-shadow(0 0 8px rgba(217,184,255,0.8))' } : undefined}
          >
            <title>{`${hourLabel(h)}: ${v} events`}</title>
          </motion.line>
        )
      })}
      <text x={c} y={c - 4} textAnchor="middle" fontSize="26" fontWeight="800" fill="#F4F2FA" fontFamily="Unbounded Variable">
        {hourLabel(peak)}
      </text>
      <text x={c} y={c + 16} textAnchor="middle" fontSize="11" fill="#8D8A9A">
        peak hour
      </text>
    </svg>
  )
}

export default function CodingRhythm({ data }) {
  const a = data.activity
  if (!a || a.count < 5) {
    return (
      <div className="max-w-xl">
        <h2 className="display text-[clamp(2.2rem,6vw,4.5rem)]">When you code</h2>
        <Unavailable title="Not enough recent activity" className="mt-6">
          GitHub only shares your last 90 days of public events, and there weren’t enough to read your daily rhythm.
        </Unavailable>
      </div>
    )
  }

  const totals = PERIODS.map((p) => ({ ...p, value: p.hours.reduce((s, h) => s + a.hours[h], 0) }))
  const sum = totals.reduce((s, p) => s + p.value, 0) || 1
  const top = [...totals].sort((x, y) => y.value - x.value)[0]
  const [title, line] = TITLES[top.key]

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr),minmax(0,1fr)]">
      <div className="order-2 lg:order-1">
        <Reveal delay={0.05}>
          <p className="text-lg text-haze">When the code happens</p>
        </Reveal>
        <Reveal delay={0.15}>
          <h2 className="display mt-2 text-[clamp(2.4rem,7vw,5.2rem)]">{title}</h2>
        </Reveal>
        <Reveal delay={0.3}>
          <p className="mt-4 max-w-md text-[17px] text-ink/75">{line}</p>
        </Reveal>

        <Reveal delay={0.45} className="mt-8 space-y-4">
          {totals.map((p, i) => {
            const pct = Math.round((p.value / sum) * 100)
            return (
              <div key={p.key}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <p.icon className="h-4 w-4" style={{ color: p.color }} aria-hidden />
                    {p.label} <span className="font-normal text-haze">{p.range}</span>
                  </span>
                  <span className="tabular-nums text-haze">{pct}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: p.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ delay: 0.6 + i * 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>
            )
          })}
        </Reveal>
        <Reveal delay={0.8}>
          <p className="mt-6 text-xs text-haze">
            Based on your last {a.count} public GitHub events, shown in your device’s time zone.
          </p>
        </Reveal>
      </div>

      <Reveal delay={0.2} className="order-1 flex justify-center lg:order-2">
        <div className="relative w-full max-w-[420px]">
          <div className="absolute inset-10 rounded-full bg-violet/30 blur-3xl" aria-hidden />
          <div className="relative">
            <Clock hours={a.hours} peak={a.peakHour} />
          </div>
        </div>
      </Reveal>
    </div>
  )
}
