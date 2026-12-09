import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Sprout } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import { languageColor } from '../utils/languageColors.js'

export default function CodingTimeline({ data }) {
  const reduce = useReducedMotion()
  const { byYear, firstRepo } = data.timeline
  const max = Math.max(...byYear.map((y) => y.created), 1)
  const busiest = [...byYear].sort((a, b) => b.created - a.created)[0]
  const scroller = useRef(null)
  const startYear = byYear[0]?.year

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [])

  return (
    <div>
      <Reveal delay={0.05}>
        <p className="text-lg text-haze">The long game</p>
      </Reveal>
      <Reveal delay={0.15}>
        <h2 className="display mt-2 max-w-4xl text-[clamp(2.2rem,6.5vw,5rem)]">
          {byYear.length > 1 ? `${byYear.length} years of building, one repo at a time.` : 'Your story starts here.'}
        </h2>
      </Reveal>

      <Reveal delay={0.3} className="panel mt-8 rounded-[24px] p-4 sm:p-6">
        <div ref={scroller} className="no-scrollbar overflow-x-auto" data-noswipe>
          <ol className="flex min-w-max items-end gap-3 sm:gap-4">
            {byYear.map((y, i) => {
              const h = 14 + (y.created / max) * 150
              const isThis = y.year === data.year
              return (
                <li key={y.year} className="flex w-[74px] flex-col items-center sm:w-[86px]">
                  <span className="mb-1.5 font-display text-lg font-bold tabular-nums">{y.created}</span>
                  <motion.div
                    className="w-full rounded-xl"
                    initial={reduce ? false : { height: 0 }}
                    animate={{ height: h }}
                    transition={{ delay: 0.4 + i * 0.06, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      background: isThis ? 'linear-gradient(180deg,#d9b8ff,#9D4DFF)' : 'linear-gradient(180deg,rgba(157,77,255,0.75),rgba(46,123,255,0.25))',
                      boxShadow: isThis ? '0 0 24px rgba(196,155,255,0.5)' : 'none',
                    }}
                  />
                  <span className={`mt-2 font-mono text-[13px] ${isThis ? 'text-ink' : 'text-haze'}`}>{y.year}</span>
                  <div className="mt-2 flex min-h-[44px] flex-col items-center gap-1">
                    {y.newLangs.slice(0, 2).map((l) => (
                      <span key={l} className="flex max-w-full items-center gap-1 truncate text-[11px] text-ink/80" title={`First ${l} repo`}>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: languageColor(l) }} />
                        <span className="truncate">{l}</span>
                      </span>
                    ))}
                    {y.newLangs.length > 2 && <span className="text-[11px] text-haze">+{y.newLangs.length - 2} more</span>}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
        <p className="mt-3 text-xs text-haze">Bars show public repos created each year. Names below a bar are languages you used for the first time that year.</p>
      </Reveal>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {firstRepo && (
          <Reveal delay={0.55} className="panel flex items-start gap-4 rounded-2xl p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet/25">
              <Sprout className="h-5 w-5 text-violet-soft" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-haze">Where it all began</p>
              <p className="mt-0.5 truncate font-mono text-lg">{firstRepo.name}</p>
              <p className="text-sm text-ink/70">
                Created {new Date(firstRepo.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                {firstRepo.language ? ` in ${firstRepo.language}` : ''}
              </p>
            </div>
          </Reveal>
        )}
        {busiest && busiest.created > 0 && (
          <Reveal delay={0.65} className="panel rounded-2xl p-5">
            <p className="text-sm text-haze">Your most prolific year</p>
            <p className="mt-0.5 font-display text-2xl font-bold">{busiest.year}</p>
            <p className="text-sm text-ink/70">
              {busiest.created} new public repo{busiest.created === 1 ? '' : 's'}
              {startYear && busiest.year !== startYear ? `, ${busiest.year - startYear} years after you joined` : ''}.
            </p>
          </Reveal>
        )}
      </div>
    </div>
  )
}
