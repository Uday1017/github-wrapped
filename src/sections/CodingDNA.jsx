import { useState } from 'react'
import { motion } from 'framer-motion'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import Reveal from '../components/Reveal.jsx'
import Unavailable from '../components/Unavailable.jsx'
import { useViewport } from '../hooks/useViewport.js'

export default function CodingDNA({ data }) {
  const { languages } = data
  const [hover, setHover] = useState(null)
  const { w } = useViewport()

  if (!languages.list.length) {
    return (
      <div className="max-w-xl">
        <h2 className="display text-[clamp(2.2rem,6vw,4.5rem)]">Your coding DNA</h2>
        <Unavailable title="No languages detected" className="mt-6">
          None of your public, non-forked repositories have a primary language yet. Push some code and come back.
        </Unavailable>
      </div>
    )
  }

  const top = languages.list[0]
  const focus = hover != null ? languages.chart[hover] : top
  const top3 = languages.list.slice(0, 3)
  // Fit the language name on one line when possible (Unbounded is wide: ~0.82em per character).
  const avail = w >= 1024 ? Math.min(w, 1152) / 2 - 56 : w - 48
  const longestWord = Math.max(...top.name.split(/\s+/).map((s) => s.length))
  const headingPx = Math.max(34, Math.min(112, avail / (longestWord * 0.82)))

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr),minmax(0,1fr)]">
      <div>
        <Reveal delay={0.05}>
          <p className="text-lg text-haze">Your most-used language</p>
        </Reveal>
        <Reveal delay={0.15}>
          <h2 className="display mt-2 break-words" style={{ fontSize: headingPx }}>
            <span className="text-gradient">{top.name}</span>
          </h2>
        </Reveal>
        <Reveal delay={0.3}>
          <p className="mt-4 max-w-md text-[17px] text-ink/75">
            {top.name} is the main language in {top.count} of your {languages.totalWithLanguage} public repos. You’ve written in{' '}
            {languages.list.length} language{languages.list.length === 1 ? '' : 's'} overall.
          </p>
        </Reveal>

        <Reveal delay={0.45} className="mt-8 flex items-end gap-3">
          {top3.map((l, i) => {
            const h = [128, 96, 72][i]
            return (
              <div key={l.name} className="flex w-1/3 max-w-[140px] flex-col items-center text-center">
                <span className="mb-2 line-clamp-1 text-sm font-medium">{l.name}</span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: h }}
                  transition={{ delay: 0.7 + i * 0.12, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="flex w-full items-start justify-center rounded-t-2xl pt-3 font-display text-2xl font-bold"
                  style={{ background: `linear-gradient(180deg, ${l.color}cc, ${l.color}22)` }}
                >
                  {i + 1}
                </motion.div>
              </div>
            )
          })}
        </Reveal>
      </div>

      <Reveal delay={0.3} className="panel rounded-[28px] p-5 sm:p-7">
        <div className="grid items-center gap-6 sm:grid-cols-[200px,minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[200px,minmax(0,1fr)]">
          <div className="relative mx-auto h-[200px] w-[200px]" data-noswipe>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languages.chart}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={68}
                  outerRadius={96}
                  paddingAngle={2}
                  stroke="none"
                  animationBegin={400}
                  animationDuration={1200}
                  onMouseEnter={(_, i) => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onClick={(_, i) => setHover(i)}
                >
                  {languages.chart.map((l, i) => (
                    <Cell key={l.name} fill={l.color} fillOpacity={hover == null || hover === i ? 1 : 0.35} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-3xl font-bold">{Math.round(focus.pct)}%</span>
              <span className="mt-0.5 max-w-[110px] truncate text-sm text-haze">{focus.name}</span>
            </div>
          </div>

          <ul className="space-y-3">
            {languages.chart.map((l, i) => (
              <li key={l.name} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: l.color }} />
                    <span className="truncate font-medium">{l.name}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-haze">
                    {l.count} repo{l.count === 1 ? '' : 's'} · {Math.round(l.pct)}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: l.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${l.pct}%` }}
                    transition={{ delay: 0.6 + i * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-5 text-xs text-haze">Based on the primary language of each public repository you own (forks excluded).</p>
      </Reveal>
    </div>
  )
}
