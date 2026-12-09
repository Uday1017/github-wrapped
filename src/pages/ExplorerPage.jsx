import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Star, GitFork, ExternalLink, Loader2, FolderSearch, Sparkles } from 'lucide-react'
import PageShell from '../components/PageShell.jsx'
import Avatar from '../components/Avatar.jsx'
import Reveal from '../components/Reveal.jsx'
import { useProfiles, errorText } from '../hooks/useProfiles.js'
import { USERNAME_RE } from '../services/githubApi.js'
import { languageColor } from '../utils/languageColors.js'

const YEAR = new Date().getFullYear()

const SORTS = {
  stars: { label: 'Most stars', fn: (a, b) => b.stargazers_count - a.stargazers_count },
  updated: { label: 'Recently pushed', fn: (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at) },
  forks: { label: 'Most forks', fn: (a, b) => b.forks_count - a.forks_count },
  created: { label: 'Newest', fn: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  name: { label: 'Name (A–Z)', fn: (a, b) => a.name.localeCompare(b.name) },
}

function Picker() {
  const navigate = useNavigate()
  const [v, setV] = useState('')
  const [err, setErr] = useState('')
  return (
    <Reveal delay={0.15}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const u = v.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?github\.com\//i, '').split('/')[0]
          if (!USERNAME_RE.test(u)) return setErr('Enter a valid GitHub username.')
          navigate(`/explore/${u}`)
        }}
        className="panel mt-8 flex flex-col gap-2 rounded-[28px] p-2 sm:flex-row sm:rounded-full"
      >
        <input
          value={v}
          onChange={(e) => setV(e.target.value)}
          placeholder="username"
          aria-label="GitHub username"
          autoCapitalize="none"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-full bg-transparent px-5 py-3 font-mono text-[15px] placeholder:text-white/25 focus:outline-none"
        />
        <button className="btn-primary">
          <FolderSearch className="h-4 w-4" aria-hidden /> Explore repositories
        </button>
      </form>
      {err && <p className="mt-3 px-4 text-sm text-blush" role="alert">{err}</p>}
    </Reveal>
  )
}

export default function ExplorerPage() {
  const { username } = useParams()
  const [result] = useProfiles(username ? [username] : [], YEAR, { contributions: false })
  const [q, setQ] = useState('')
  const [lang, setLang] = useState(null)
  const [sort, setSort] = useState('stars')
  const [forks, setForks] = useState(false)

  const repos = useMemo(() => {
    if (result?.status !== 'ready') return []
    return result.data._repos
  }, [result])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return repos
      .filter((r) => forks || !r.fork)
      .filter((r) => !lang || r.language === lang)
      .filter((r) => !term || r.name.toLowerCase().includes(term) || (r.description || '').toLowerCase().includes(term))
      .sort(SORTS[sort].fn)
  }, [repos, q, lang, sort, forks])

  if (!username) {
    return (
      <PageShell
        title="Repository explorer"
        intro="Browse every public repository of any developer. Search, filter by language and sort by stars, forks or activity."
        aurora={['#2E7BFF', '#5EE6C9', '#9D4DFF']}
      >
        <Picker />
      </PageShell>
    )
  }

  const d = result?.data
  return (
    <PageShell aurora={['#2E7BFF', '#5EE6C9', '#9D4DFF']} wide>
      {(!result || result.status === 'loading') && (
        <p className="mt-24 flex items-center justify-center gap-2 text-haze">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading repositories…
        </p>
      )}
      {result?.status === 'error' && (
        <div className="mt-16 text-center">
          <h1 className="display text-[clamp(1.8rem,5vw,3rem)]">Couldn’t load @{username}</h1>
          <p className="mt-3 text-haze">{errorText(result.error)}</p>
          <Link to="/explore" className="btn-primary mt-6">Try another username</Link>
        </div>
      )}
      {result?.status === 'ready' && (
        <>
          <Reveal className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <Avatar src={d.profile.avatar} name={d.profile.name} size={72} />
            <div className="min-w-0 flex-1">
              <h1 className="display break-words text-[clamp(2rem,5.5vw,3.6rem)]">{d.profile.name}’s repos</h1>
              <p className="mt-1 font-mono text-sm text-haze">@{d.profile.login}</p>
            </div>
            <Link to={`/u/${d.profile.login}`} className="btn-ghost text-sm">
              <Sparkles className="h-4 w-4" aria-hidden /> See their Wrapped
            </Link>
          </Reveal>

          <Reveal delay={0.1} className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Public repos', d.lifetime.publicRepos],
              ['Stars', d.lifetime.stars],
              ['Forks received', d.lifetime.forksReceived],
              ['Languages', d.languages.list.length],
            ].map(([l, v]) => (
              <div key={l} className="panel rounded-2xl p-4">
                <p className="font-display text-2xl font-bold tabular-nums">{v.toLocaleString()}</p>
                <p className="text-sm text-haze">{l}</p>
              </div>
            ))}
          </Reveal>

          {d.languages.list.length > 0 && (
            <Reveal delay={0.2} className="panel mt-4 rounded-2xl p-4 sm:p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-base font-semibold">Language map</h2>
                <span className="text-xs text-haze">Tap a language to filter</span>
              </div>
              <div className="mt-3 flex h-4 overflow-hidden rounded-full">
                {d.languages.list.map((l) => (
                  <button
                    key={l.name}
                    onClick={() => setLang(lang === l.name ? null : l.name)}
                    style={{ width: `${l.pct}%`, background: l.color, opacity: !lang || lang === l.name ? 1 : 0.25 }}
                    aria-label={`Filter by ${l.name}`}
                    className="transition-opacity"
                  />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {d.languages.list.map((l) => (
                  <button
                    key={l.name}
                    onClick={() => setLang(lang === l.name ? null : l.name)}
                    aria-pressed={lang === l.name}
                    className={`chip text-[13px] transition ${lang === l.name ? '!border-white/40 !bg-white/15' : 'hover:bg-white/10'}`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />
                    {l.name} <span className="text-haze">{l.count}</span>
                  </button>
                ))}
              </div>
            </Reveal>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="panel flex flex-1 items-center gap-2 rounded-full px-4 py-2.5">
              <Search className="h-4 w-4 text-haze" aria-hidden />
              <span className="sr-only">Search repositories</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name or description"
                className="min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-white/30 focus:outline-none"
              />
            </label>
            <div className="flex gap-2">
              <label className="panel flex items-center rounded-full px-3">
                <span className="sr-only">Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-transparent py-2.5 text-sm focus:outline-none">
                  {Object.entries(SORTS).map(([k, s]) => (
                    <option key={k} value={k} className="bg-coal">
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={() => setForks((f) => !f)} aria-pressed={forks} className={`btn-ghost !py-2.5 text-sm ${forks ? '!bg-white/15' : ''}`}>
                <GitFork className="h-4 w-4" aria-hidden /> {forks ? 'Showing forks' : 'Include forks'}
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm text-haze">
            {filtered.length} of {repos.length} repositories{lang ? ` in ${lang}` : ''}
            {repos.length >= 300 ? ' (first 300 shown)' : ''}
          </p>

          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false}>
              {filtered.map((r) => (
                <motion.li key={r.name} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
                  <a
                    href={r.html_url || undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="panel group flex h-full flex-col rounded-2xl p-4 transition hover:border-white/20 hover:bg-white/[0.05]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[15px] font-medium">{r.name}</span>
                      <ExternalLink className="h-4 w-4 shrink-0 text-haze transition group-hover:text-ink" aria-hidden />
                    </div>
                    <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-ink/65">{r.description || 'No description yet.'}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-haze">
                      {r.language && (
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full" style={{ background: languageColor(r.language) }} />
                          {r.language}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5" aria-hidden /> {r.stargazers_count}
                      </span>
                      <span className="flex items-center gap-1">
                        <GitFork className="h-3.5 w-3.5" aria-hidden /> {r.forks_count}
                      </span>
                      {r.fork && <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px]">fork</span>}
                      <span className="ml-auto">{new Date(r.pushed_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span>
                    </div>
                  </a>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {!filtered.length && (
            <p className="mt-10 text-center text-haze">No repositories match. Clear the search or pick another language.</p>
          )}
        </>
      )}
    </PageShell>
  )
}
