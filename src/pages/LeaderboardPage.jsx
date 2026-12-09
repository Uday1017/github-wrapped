import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, X, Trophy, Loader2 } from 'lucide-react'
import PageShell from '../components/PageShell.jsx'
import Avatar from '../components/Avatar.jsx'
import Reveal from '../components/Reveal.jsx'
import { useProfiles, errorText } from '../hooks/useProfiles.js'
import { USERNAME_RE } from '../services/githubApi.js'

const YEAR = new Date().getFullYear()
const MAX = 8

const METRICS = {
  contributions: { label: 'Contributions', unit: `in ${YEAR}`, get: (d) => d.yearly.contributions },
  streak: { label: 'Longest streak', unit: 'days', get: (d) => d.calendar?.longestStreak ?? null },
  stars: { label: 'Stars', unit: 'received', get: (d) => d.lifetime.stars },
  followers: { label: 'Followers', unit: '', get: (d) => d.profile.followers },
  repos: { label: 'Repos', unit: 'public', get: (d) => d.lifetime.publicRepos },
  languages: { label: 'Languages', unit: 'used', get: (d) => d.languages.list.length },
}

const MEDALS = ['🥇', '🥈', '🥉']

export default function LeaderboardPage() {
  const [params, setParams] = useSearchParams()
  const users = (params.get('users') || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, MAX)
  const by = METRICS[params.get('by')] ? params.get('by') : 'contributions'
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const results = useProfiles(users, YEAR)

  const update = (nextUsers, nextBy = by) => {
    const p = {}
    if (nextUsers.length) p.users = nextUsers.join(',')
    if (nextBy !== 'contributions') p.by = nextBy
    setParams(p)
  }

  function add(e) {
    e.preventDefault()
    const names = input
      .split(/[\s,]+/)
      .map((v) => v.replace(/^@/, '').replace(/^https?:\/\/(www\.)?github\.com\//i, '').split('/')[0])
      .filter(Boolean)
    const bad = names.find((n) => !USERNAME_RE.test(n))
    if (bad) return setError(`“${bad}” isn’t a valid GitHub username.`)
    const merged = [...users]
    for (const n of names) if (!merged.some((u) => u.toLowerCase() === n.toLowerCase())) merged.push(n)
    if (merged.length > MAX) setError(`Up to ${MAX} developers per leaderboard, to stay within GitHub’s free limits.`)
    else setError('')
    setInput('')
    update(merged.slice(0, MAX))
  }

  const metric = METRICS[by]
  const ready = results.filter((r) => r.status === 'ready')
  const ranked = [...ready].sort((a, b) => (metric.get(b.data) ?? -1) - (metric.get(a.data) ?? -1))
  const top = Math.max(1, ...ranked.map((r) => metric.get(r.data) ?? 0))
  const loading = results.some((r) => r.status === 'loading')

  return (
    <PageShell
      title="Developer leaderboard"
      intro="Add your friends, classmates or teammates and see who ruled the year. Rank by contributions, streaks, stars and more."
      aurora={['#FFB347', '#9D4DFF', '#2E7BFF']}
    >
      <Reveal delay={0.15}>
        <form onSubmit={add} className="panel mt-8 flex flex-col gap-2 rounded-[28px] p-2 sm:flex-row sm:rounded-full">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add usernames, separated by commas"
            aria-label="GitHub usernames to add"
            autoCapitalize="none"
            spellCheck={false}
            className="min-w-0 flex-1 rounded-full bg-transparent px-5 py-3 font-mono text-[15px] placeholder:text-white/25 focus:outline-none"
          />
          <button type="submit" className="btn-primary" disabled={users.length >= MAX}>
            <Plus className="h-4 w-4" aria-hidden /> Add to leaderboard
          </button>
        </form>
        {error && <p className="mt-3 px-4 text-sm text-blush" role="alert">{error}</p>}
        {users.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {users.map((u) => (
              <li key={u} className="chip !pr-1.5 font-mono text-[13px]">
                {u}
                <button onClick={() => update(users.filter((x) => x !== u))} aria-label={`Remove ${u}`} className="rounded-full p-1 hover:bg-white/10">
                  <X className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Reveal>

      {users.length > 0 && (
        <>
          <div role="tablist" aria-label="Rank by" className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1">
            {Object.entries(METRICS).map(([key, m]) => (
              <button
                key={key}
                role="tab"
                aria-selected={by === key}
                onClick={() => update(users, key)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${by === key ? 'bg-ink text-void' : 'border border-white/10 text-ink/75 hover:bg-white/[0.06]'}`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <ol className="mt-6 space-y-2.5">
            {ranked.map((r, i) => {
              const v = metric.get(r.data)
              return (
                <motion.li
                  key={r.username}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  className={`relative overflow-hidden rounded-2xl border p-3 sm:p-4 ${i === 0 ? 'border-yellow-300/40 bg-yellow-300/[0.06]' : 'border-white/[0.07] bg-white/[0.03]'}`}
                >
                  <motion.div
                    className="absolute inset-y-0 left-0 -z-0 bg-gradient-to-r from-violet/25 to-transparent"
                    initial={false}
                    animate={{ width: `${((v ?? 0) / top) * 100}%` }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <div className="relative flex items-center gap-3 sm:gap-4">
                    <span className="w-8 text-center font-display text-lg font-bold">{MEDALS[i] || i + 1}</span>
                    <Avatar src={r.data.profile.avatar} name={r.data.profile.name} size={44} ring={i === 0} />
                    <Link to={`/u/${r.data.profile.login}`} className="min-w-0 flex-1 hover:underline">
                      <p className="truncate font-semibold">{r.data.profile.name}</p>
                      <p className="truncate font-mono text-[13px] text-haze">
                        @{r.data.profile.login} · {r.data.personality.title}
                      </p>
                    </Link>
                    <div className="text-right">
                      <p className="font-display text-xl font-bold tabular-nums sm:text-2xl">{v == null ? '—' : v.toLocaleString()}</p>
                      <p className="text-xs text-haze">{metric.unit}</p>
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </ol>

          {loading && (
            <p className="mt-6 flex items-center justify-center gap-2 text-sm text-haze">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading profiles…
            </p>
          )}
          {results
            .filter((r) => r.status === 'error')
            .map((r) => (
              <p key={r.username} className="mt-3 rounded-2xl border border-blush/25 bg-blush/[0.06] p-3 text-sm">
                <span className="font-mono">@{r.username}</span>: {errorText(r.error)}
              </p>
            ))}

          {ranked.length >= 2 && (
            <p className="mt-6 text-center text-sm text-haze">Share this page’s link: everyone in the leaderboard is saved in it.</p>
          )}
        </>
      )}

      {!users.length && (
        <Reveal delay={0.3} className="mt-14 flex flex-col items-center text-center">
          <Trophy className="h-10 w-10 text-yellow-300/80" aria-hidden />
          <p className="mt-4 max-w-sm text-haze">Your leaderboard is empty. Add at least two usernames above to start ranking.</p>
        </Reveal>
      )}
    </PageShell>
  )
}
