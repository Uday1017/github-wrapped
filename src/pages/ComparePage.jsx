import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Swords, Loader2, ArrowUpRight, Crown } from 'lucide-react'
import PageShell from '../components/PageShell.jsx'
import Avatar from '../components/Avatar.jsx'
import Reveal from '../components/Reveal.jsx'
import { useProfiles, errorText } from '../hooks/useProfiles.js'

const YEAR = new Date().getFullYear()
const clean = (v) => v.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?github\.com\//i, '').split('/')[0]

const METRICS = [
  { label: `Contributions in ${YEAR}`, get: (d) => d.yearly.contributions },
  { label: 'Longest streak (days)', get: (d) => d.calendar?.longestStreak ?? null },
  { label: 'Active days', get: (d) => d.calendar?.activeDays ?? null },
  { label: 'Stars received', get: (d) => d.lifetime.stars },
  { label: 'Forks received', get: (d) => d.lifetime.forksReceived },
  { label: 'Public repos', get: (d) => d.lifetime.publicRepos },
  { label: 'Followers', get: (d) => d.profile.followers },
  { label: 'Languages used', get: (d) => d.languages.list.length },
  { label: 'Years on GitHub', get: (d) => Math.floor(d.profile.accountYears) },
]

function Row({ m, a, b, i }) {
  const va = m.get(a)
  const vb = m.get(b)
  const max = Math.max(va ?? 0, vb ?? 0, 1)
  const win = va == null || vb == null || va === vb ? null : va > vb ? 'a' : 'b'
  const cell = (v, side) => (
    <div className={`flex items-center gap-3 ${side === 'a' ? 'flex-row-reverse text-right' : ''}`}>
      <span className={`w-16 shrink-0 font-display text-lg font-bold tabular-nums sm:w-20 sm:text-xl ${win === side ? 'text-ink' : 'text-ink/55'}`}>
        {v == null ? '—' : v.toLocaleString()}
      </span>
      <div className={`h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06] ${side === 'a' ? 'flex justify-end' : ''}`}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: side === 'a' ? 'linear-gradient(270deg,#9D4DFF,#C49BFF)' : 'linear-gradient(90deg,#2E7BFF,#7FB0FF)', opacity: win && win !== side ? 0.45 : 1 }}
          initial={{ width: 0 }}
          animate={{ width: `${((v ?? 0) / max) * 100}%` }}
          transition={{ delay: 0.2 + i * 0.06, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  )
  return (
    <li className="py-3.5">
      <p className="mb-2 text-center text-sm text-haze">{m.label}</p>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {cell(va, 'a')}
        {cell(vb, 'b')}
      </div>
    </li>
  )
}

function Side({ d, color }) {
  return (
    <div className="flex min-w-0 flex-col items-center text-center">
      <Avatar src={d.profile.avatar} name={d.profile.name} size={84} />
      <p className="mt-3 max-w-full truncate font-display text-lg font-bold sm:text-xl">{d.profile.name}</p>
      <p className="font-mono text-sm text-haze">@{d.profile.login}</p>
      <p className="mt-2 text-sm" style={{ color }}>
        {d.personality.badge} {d.personality.title}
      </p>
      <Link to={`/u/${d.profile.login}`} className="mt-3 inline-flex items-center gap-1 whitespace-nowrap text-[13px] sm:text-sm text-ink/70 underline decoration-white/20 underline-offset-4 hover:text-ink">
        Their Wrapped <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
      </Link>
    </div>
  )
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams()
  const a = params.get('a') || ''
  const b = params.get('b') || ''
  const [ia, setIa] = useState(a)
  const [ib, setIb] = useState(b)
  const [formError, setFormError] = useState('')
  const results = useProfiles(a && b ? [a, b] : [], YEAR)

  function submit(e) {
    e.preventDefault()
    const ca = clean(ia)
    const cb = clean(ib)
    if (!ca || !cb) return setFormError('Enter two GitHub usernames to compare.')
    if (ca.toLowerCase() === cb.toLowerCase()) return setFormError('Pick two different usernames.')
    setFormError('')
    setParams({ a: ca, b: cb })
  }

  const ready = results.length === 2 && results.every((r) => r.status === 'ready')
  const loading = results.some((r) => r.status === 'loading')
  const errors = results.filter((r) => r.status === 'error')

  let score = null
  if (ready) {
    const [da, db] = results.map((r) => r.data)
    score = METRICS.reduce(
      (s, m) => {
        const va = m.get(da)
        const vb = m.get(db)
        if (va == null || vb == null || va === vb) return s
        return va > vb ? { ...s, a: s.a + 1 } : { ...s, b: s.b + 1 }
      },
      { a: 0, b: 0 },
    )
  }

  return (
    <PageShell
      title="Developer face-off"
      intro="Put two public GitHub profiles side by side: contributions, streaks, stars, languages and personality."
      aurora={['#9D4DFF', '#2E7BFF', '#3b1f6e']}
    >
      <Reveal delay={0.15}>
        <form onSubmit={submit} className="panel mt-8 grid gap-2 rounded-[28px] p-2 sm:grid-cols-[1fr,auto,1fr,auto] sm:items-center sm:rounded-full">
          <input
            value={ia}
            onChange={(e) => setIa(e.target.value)}
            placeholder="first-username"
            aria-label="First GitHub username"
            autoCapitalize="none"
            spellCheck={false}
            className="rounded-full bg-transparent px-5 py-3 font-mono text-[15px] placeholder:text-white/25 focus:outline-none"
          />
          <span className="hidden font-display text-sm font-bold text-haze sm:block">vs</span>
          <input
            value={ib}
            onChange={(e) => setIb(e.target.value)}
            placeholder="second-username"
            aria-label="Second GitHub username"
            autoCapitalize="none"
            spellCheck={false}
            className="rounded-full border-t border-white/[0.06] bg-transparent px-5 py-3 font-mono text-[15px] placeholder:text-white/25 focus:outline-none sm:border-l sm:border-t-0"
          />
          <button type="submit" className="btn-primary">
            <Swords className="h-4 w-4" aria-hidden /> Compare
          </button>
        </form>
        {formError && <p className="mt-3 px-4 text-sm text-blush" role="alert">{formError}</p>}
      </Reveal>

      {loading && (
        <p className="mt-12 flex items-center justify-center gap-2 text-haze">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading both profiles…
        </p>
      )}

      {errors.length > 0 && !loading && (
        <div className="mt-10 space-y-2">
          {errors.map((r) => (
            <p key={r.username} className="panel rounded-2xl p-4 text-sm">
              <span className="font-mono">@{r.username}</span>: {errorText(r.error)}
            </p>
          ))}
        </div>
      )}

      {ready && (
        <section className="mt-12" aria-label="Comparison results">
          <div className="grid grid-cols-[1fr,auto,1fr] items-start gap-3">
            <Side d={results[0].data} color="#C49BFF" />
            <div className="mt-6 flex flex-col items-center">
              <span className="display text-2xl text-white/30 sm:text-4xl">vs</span>
            </div>
            <Side d={results[1].data} color="#7FB0FF" />
          </div>

          <div className="panel mt-8 rounded-[28px] px-4 py-2 sm:px-8">
            <ul className="divide-y divide-white/[0.06]">
              {METRICS.map((m, i) => (
                <Row key={m.label} m={m} a={results[0].data} b={results[1].data} i={i} />
              ))}
            </ul>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {results.map((r) => (
              <div key={r.username} className="panel rounded-2xl p-5">
                <p className="text-sm text-haze">Top languages for @{r.data.profile.login}</p>
                <div className="mt-3 flex h-3 overflow-hidden rounded-full">
                  {r.data.languages.chart.map((l) => (
                    <span key={l.name} style={{ width: `${l.pct}%`, background: l.color }} title={`${l.name} ${Math.round(l.pct)}%`} />
                  ))}
                </div>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {r.data.languages.list.slice(0, 4).map((l) => (
                    <li key={l.name} className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />
                      {l.name} <span className="text-haze">{Math.round(l.pct)}%</span>
                    </li>
                  ))}
                  {!r.data.languages.list.length && <li className="text-haze">No languages detected</li>}
                </ul>
              </div>
            ))}
          </div>

          <Reveal delay={0.6} className="mt-8 rounded-[28px] border border-white/10 bg-gradient-to-br from-violet/30 to-volt/20 p-6 text-center sm:p-8">
            <Crown className="mx-auto h-7 w-7 text-yellow-300" aria-hidden />
            <p className="display mt-3 text-[clamp(1.6rem,4.5vw,2.8rem)]">
              {score.a === score.b
                ? 'A perfect tie.'
                : `@${results[score.a > score.b ? 0 : 1].data.profile.login} takes it, ${Math.max(score.a, score.b)}–${Math.min(score.a, score.b)}.`}
            </p>
            <p className="mt-2 text-sm text-ink/70">Categories won out of {METRICS.length}. Just for fun: every developer’s year is different.</p>
          </Reveal>
        </section>
      )}

      {!a && !b && (
        <p className="mt-10 text-center text-sm text-haze">
          Tip: send the page link to a friend after comparing. The usernames are saved in the address.
        </p>
      )}
    </PageShell>
  )
}
