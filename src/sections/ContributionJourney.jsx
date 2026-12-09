import { useEffect, useRef } from 'react'
import { Flame, CalendarCheck, Zap, Trophy } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import Heatmap, { HEAT } from '../components/Heatmap.jsx'
import AnimatedCounter from '../components/AnimatedCounter.jsx'
import Unavailable from '../components/Unavailable.jsx'
import { WEEKDAYS } from '../utils/calculateStats.js'
import { useViewport } from '../hooks/useViewport.js'

function fmt(iso) {
  return new Date(iso + 'T00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}

export default function ContributionJourney({ data }) {
  const { calendar, year } = data
  const { w } = useViewport()
  const scroller = useRef(null)

  // On small screens, start scrolled to the most recent months.
  useEffect(() => {
    const el = scroller.current
    if (el && el.scrollWidth > el.clientWidth && year === new Date().getFullYear()) el.scrollLeft = el.scrollWidth
  }, [year])

  if (!calendar) {
    return (
      <div className="max-w-xl">
        <h2 className="display text-[clamp(2.2rem,6vw,4.5rem)]">Your contribution journey</h2>
        <Unavailable title="Contribution calendar unavailable" className="mt-6">
          The free contribution-calendar service didn’t respond. GitHub’s public API doesn’t include this calendar without a sign-in, so
          we show nothing instead of a guess. Try again in a few minutes.
        </Unavailable>
      </div>
    )
  }

  const gap = w < 640 ? 3 : 4
  const avail = Math.min(w, 1152) - (w < 640 ? 40 : 64) - (w < 640 ? 32 : 48)
  const cell = Math.max(11, Math.min(18, Math.floor((avail + gap) / 54 - gap)))
  const maxWeekday = Math.max(...calendar.weekdayTotals, 1)
  const activePct = Math.round((calendar.activeDays / Math.max(1, calendar.elapsedDays)) * 100)

  const headline =
    activePct >= 60
      ? 'You showed up almost every day.'
      : activePct >= 30
        ? 'A steady rhythm, all year long.'
        : calendar.total > 0
          ? 'Bursts of brilliance, right when it mattered.'
          : 'A quiet year on the graph.'

  return (
    <div>
      <Reveal delay={0.05}>
        <p className="text-lg text-haze">Your {year}, one square at a time</p>
      </Reveal>
      <Reveal delay={0.15}>
        <h2 className="display mt-2 max-w-4xl text-[clamp(2.1rem,6vw,4.6rem)]">{headline}</h2>
      </Reveal>

      <Reveal delay={0.25} className="panel mt-7 rounded-[24px] p-4 sm:p-6">
        <div ref={scroller} className="no-scrollbar flex overflow-x-auto pt-7 lg:justify-center" data-noswipe>
          <Heatmap days={calendar.days} year={year} cell={cell} gap={gap} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-haze">
          <span>Hover or tap a square for details.</span>
          <span className="flex items-center gap-1.5">
            Less
            {HEAT.map((c) => (
              <span key={c} className="h-3 w-3 rounded-[3px]" style={{ background: c }} />
            ))}
            More
          </span>
        </div>
      </Reveal>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr),minmax(0,1fr)]">
        <Reveal delay={0.45} className="grid grid-cols-2 content-start gap-3 sm:grid-cols-4">
          {[
            { icon: Zap, label: 'Contributions', value: calendar.total },
            { icon: CalendarCheck, label: `Active days (${activePct}%)`, value: calendar.activeDays },
            { icon: Trophy, label: 'Longest streak', value: calendar.longestStreak, suffix: 'd' },
            { icon: Flame, label: 'Current streak', value: calendar.currentStreak, suffix: 'd' },
          ].map((s, i) => (
            <div key={s.label} className="panel rounded-2xl p-4">
              <s.icon className="h-5 w-5 text-violet-soft" aria-hidden />
              <AnimatedCounter value={s.value} suffix={s.suffix} delay={0.6 + i * 0.1} className="mt-2 block font-display text-2xl font-bold sm:text-3xl" />
              <p className="mt-0.5 text-sm text-haze">{s.label}</p>
            </div>
          ))}
        </Reveal>

        <Reveal delay={0.6} className="panel self-start rounded-2xl p-4 sm:p-5">
          <h3 className="font-display text-base font-semibold">Your week, by contributions</h3>
          <div className="mt-4 flex h-24 items-end gap-2">
            {calendar.weekdayTotals.map((t, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className="w-full rounded-md transition-all duration-1000"
                  style={{
                    height: `${Math.max(6, (t / maxWeekday) * 80)}px`,
                    background: i === calendar.busiestWeekday ? '#d9b8ff' : 'rgba(157,77,255,0.55)',
                  }}
                  title={`${WEEKDAYS[i]}: ${t}`}
                />
                <span className="text-[11px] text-haze">{WEEKDAYS[i].slice(0, 2)}</span>
              </div>
            ))}
          </div>
          {calendar.busiestDay && (
            <p className="mt-4 text-sm text-ink/80">
              Biggest day: <span className="font-semibold text-ink">{fmt(calendar.busiestDay.date)}</span> with {calendar.busiestDay.count}{' '}
              contributions.
            </p>
          )}
        </Reveal>
      </div>
    </div>
  )
}
