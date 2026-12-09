import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export const HEAT = ['rgba(255,255,255,0.06)', '#3b1f6e', '#6a2fd0', '#9d4dff', '#d9b8ff']

function iso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function buildWeeks(days, year) {
  const byDate = new Map(days.map((d) => [d.date, d]))
  const start = new Date(year, 0, 1)
  start.setDate(start.getDate() - start.getDay()) // back to Sunday
  const end = new Date(year, 11, 31)
  const today = iso(new Date())
  const weeks = []
  const cur = new Date(start)
  while (cur <= end) {
    const week = []
    for (let i = 0; i < 7; i++) {
      const key = iso(cur)
      const inYear = cur.getFullYear() === year
      const d = byDate.get(key)
      week.push({
        date: key,
        inYear,
        future: key > today,
        count: d?.count ?? 0,
        level: d?.level ?? 0,
        month: cur.getMonth(),
        dayOfMonth: cur.getDate(),
      })
      cur.setDate(cur.getDate() + 1)
    }
    weeks.push(week)
  }
  return weeks
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function Heatmap({ days, year, cell = 13, gap = 3, interactive = true, animate = true, showMonths = true }) {
  const reduce = useReducedMotion()
  const weeks = useMemo(() => buildWeeks(days, year), [days, year])
  const [tip, setTip] = useState(null)

  const monthLabels = []
  weeks.forEach((w, i) => {
    const first = w.find((d) => d.inYear && d.dayOfMonth === 1)
    if (first) monthLabels.push({ i, label: MONTH_SHORT[first.month] })
  })

  const width = weeks.length * (cell + gap) - gap

  return (
    <div className="relative" style={{ width }} data-heatmap-root>
      {showMonths && (
        <div className="relative mb-2 h-4 text-[11px] text-haze">
          {monthLabels.map((m) => (
            <span key={m.label} className="absolute" style={{ left: m.i * (cell + gap) }}>
              {m.label}
            </span>
          ))}
        </div>
      )}
      <div className="flex" style={{ gap }} onMouseLeave={() => setTip(null)}>
        {weeks.map((week, wi) => (
          <motion.div
            key={wi}
            className="flex flex-col"
            style={{ gap }}
            initial={animate && !reduce ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: animate ? 0.3 + wi * 0.018 : 0, duration: 0.4 }}
          >
            {week.map((d) => {
              const hidden = !d.inYear
              const label = `${d.count} contribution${d.count === 1 ? '' : 's'} on ${new Date(d.date + 'T00:00').toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}`
              const style = {
                width: cell,
                height: cell,
                borderRadius: Math.max(2, cell * 0.25),
                background: hidden ? 'transparent' : d.future ? 'transparent' : HEAT[d.level],
                border: !hidden && d.future ? '1px dashed rgba(255,255,255,0.08)' : 'none',
                boxShadow: d.level === 4 && !d.future ? '0 0 10px rgba(217,184,255,0.45)' : 'none',
              }
              if (!interactive || hidden || d.future) return <span key={d.date} style={style} aria-hidden={hidden} />
              return (
                <button
                  key={d.date}
                  type="button"
                  style={style}
                  aria-label={label}
                  onMouseEnter={(e) => setTip({ label, el: e.currentTarget })}
                  onFocus={(e) => setTip({ label, el: e.currentTarget })}
                  onClick={(e) => setTip({ label, el: e.currentTarget })}
                  className="transition-transform hover:scale-125 focus-visible:scale-125"
                />
              )
            })}
          </motion.div>
        ))}
      </div>
      {tip && <Tip tip={tip} />}
    </div>
  )
}

function Tip({ tip }) {
  const el = tip.el
  const parent = el.closest('[data-heatmap-root]')
  const pr = parent.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const left = r.left - pr.left + r.width / 2
  const top = r.top - pr.top
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-white/10 bg-coal px-2.5 py-1.5 text-xs text-ink shadow-xl"
      style={{ left, top: top - 6 }}
    >
      {tip.label}
    </div>
  )
}
