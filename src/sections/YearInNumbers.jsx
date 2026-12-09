import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { GitPullRequest, CircleDot, Star, GitFork, FolderGit2, Flame, FolderPlus } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import AnimatedCounter from '../components/AnimatedCounter.jsx'
import Unavailable from '../components/Unavailable.jsx'
import { MONTHS } from '../utils/calculateStats.js'

function Stat({ icon: Icon, label, value, delay, note }) {
  return (
    <div className="panel rounded-2xl p-4 sm:p-5">
      <Icon className="h-5 w-5 text-violet-soft" aria-hidden />
      <div className="mt-3 font-display text-2xl font-bold sm:text-3xl">
        {value == null ? <span className="text-haze">—</span> : typeof value === 'number' ? <AnimatedCounter value={value} delay={delay} /> : value}
      </div>
      <p className="mt-1 text-sm text-haze">{label}</p>
      {note && <p className="mt-1 text-xs text-haze/80">{note}</p>}
    </div>
  )
}

function MonthTip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="panel rounded-lg px-3 py-2 text-sm">
      <span className="font-medium">{d.full}</span>: {d.count.toLocaleString()} contributions
    </div>
  )
}

export default function YearInNumbers({ data }) {
  const { yearly, lifetime, calendar, year } = data
  const month = yearly.mostActiveMonth
  const monthly = calendar?.monthTotals.map((count, i) => ({ m: MONTHS[i].slice(0, 1), full: MONTHS[i], count })) ?? null

  return (
    <div>
      <Reveal delay={0.05}>
        <p className="text-lg text-haze">In {year}, you made</p>
      </Reveal>

      {yearly.contributions != null ? (
        <Reveal delay={0.15}>
          <h2 className="display mt-2 text-[clamp(4.5rem,19vw,13rem)] leading-[0.85]">
            <AnimatedCounter value={yearly.contributions} duration={2.2} delay={0.2} className="text-gradient" />
          </h2>
          <p className="mt-6 font-display text-xl font-semibold sm:text-2xl">contributions</p>
        </Reveal>
      ) : (
        <Reveal delay={0.15} className="mt-4 max-w-lg">
          <Unavailable title="Contribution total unavailable">
            The contribution calendar service didn’t respond, so we’re not showing a number rather than guessing one.
          </Unavailable>
        </Reveal>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.1fr),minmax(0,1fr)] lg:items-end">
        <div>
          <Reveal delay={0.35}>
            <h3 className="mb-3 font-display text-base font-semibold">This year</h3>
          </Reveal>
          <Reveal delay={0.4} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat icon={GitPullRequest} label="Pull requests" value={yearly.prs} delay={0.6} />
            <Stat icon={CircleDot} label="Issues opened" value={yearly.issues} delay={0.7} />
            <Stat icon={FolderPlus} label="New repos" value={yearly.reposCreated} delay={0.8} />
            <Stat icon={Flame} label="Most active month" value={month != null ? MONTHS[month].slice(0, 3) : null} />
          </Reveal>

          <Reveal delay={0.5}>
            <h3 className="mb-3 mt-7 font-display text-base font-semibold">All time</h3>
          </Reveal>
          <Reveal delay={0.55} className="grid grid-cols-3 gap-3">
            <Stat icon={Star} label="Stars received" value={lifetime.stars} delay={0.8} />
            <Stat icon={GitFork} label="Forks received" value={lifetime.forksReceived} delay={0.9} />
            <Stat icon={FolderGit2} label="Public repos" value={lifetime.publicRepos} delay={1} />
          </Reveal>
        </div>

        {monthly && (
          <Reveal delay={0.7} className="panel rounded-3xl p-5" >
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-base font-semibold">Month by month</h3>
              {month != null && <span className="text-sm text-haze">Peak: {MONTHS[month]}</span>}
            </div>
            <div className="mt-4 h-44 sm:h-52" data-noswipe>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                  <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fill: '#8D8A9A', fontSize: 12 }} />
                  <Tooltip content={<MonthTip />} cursor={{ fill: 'rgba(255,255,255,0.05)', radius: 6 }} />
                  <Bar dataKey="count" radius={[6, 6, 2, 2]} animationDuration={1200} animationBegin={500}>
                    {monthly.map((d, i) => (
                      <Cell key={i} fill={i === month ? '#d9b8ff' : '#9D4DFF'} fillOpacity={i === month ? 1 : 0.55} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Reveal>
        )}
      </div>

      <Reveal delay={0.9}>
        <p className="mt-6 text-xs text-haze">
          “This year” counts public activity in {year}. “All time” covers your public repos since you joined. Private work isn’t included.
        </p>
      </Reveal>
    </div>
  )
}
