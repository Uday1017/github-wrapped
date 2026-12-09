import { Star, GitFork, ExternalLink, Clock, Trophy } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import Unavailable from '../components/Unavailable.jsx'
import { languageColor } from '../utils/languageColors.js'

function timeAgo(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (days < 1) return 'today'
  if (days < 2) return 'yesterday'
  if (days < 30) return `${days} days ago`
  if (days < 365) return `${Math.floor(days / 30)} month${days < 60 ? '' : 's'} ago`
  return `${Math.floor(days / 365)} year${days < 730 ? '' : 's'} ago`
}

function RepoLink({ repo, className, children }) {
  if (!repo.html_url) return <div className={className}>{children}</div>
  return (
    <a href={repo.html_url} target="_blank" rel="noreferrer" className={`group ${className}`} aria-label={`Open ${repo.name} on GitHub`}>
      {children}
    </a>
  )
}

function Meta({ repo }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-haze">
      {repo.language && (
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: languageColor(repo.language) }} />
          {repo.language}
        </span>
      )}
      <span className="flex items-center gap-1">
        <Star className="h-3.5 w-3.5" aria-hidden /> {repo.stargazers_count.toLocaleString()}
      </span>
      <span className="flex items-center gap-1">
        <GitFork className="h-3.5 w-3.5" aria-hidden /> {repo.forks_count.toLocaleString()}
      </span>
    </div>
  )
}

export default function BestProjects({ data }) {
  const { top, recent, mostPopular } = data.repos

  if (!mostPopular) {
    return (
      <div className="max-w-xl">
        <h2 className="display text-[clamp(2.2rem,6vw,4.5rem)]">Your best projects</h2>
        <Unavailable title="No public repositories yet" className="mt-6">
          Once you publish a repository it will show up here.
        </Unavailable>
      </div>
    )
  }

  const others = top.filter((r) => r.name !== mostPopular.name)

  return (
    <div>
      <Reveal delay={0.05}>
        <p className="text-lg text-haze">The project people loved most</p>
      </Reveal>

      <Reveal delay={0.15}>
        <RepoLink
          repo={mostPopular}
          className="relative mt-4 block overflow-hidden rounded-[28px] border border-white/10 p-6 transition hover:border-white/25 sm:p-9"
        >
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-violet/45 via-coal/80 to-volt/30" />
          <div
            className="absolute -right-10 -top-10 h-56 w-56 rounded-full opacity-40 blur-3xl"
            style={{ background: languageColor(mostPopular.language || '') }}
            aria-hidden
          />
          <div className="flex items-start justify-between gap-4">
            <span className="chip bg-black/20">
              <Trophy className="h-3.5 w-3.5 text-yellow-300" aria-hidden /> Most popular
            </span>
            {mostPopular.html_url && <ExternalLink className="h-5 w-5 text-haze transition group-hover:text-ink" aria-hidden />}
          </div>
          <h2 className="display mt-6 break-all text-[clamp(2rem,6.5vw,4.6rem)]">{mostPopular.name}</h2>
          {mostPopular.description && <p className="mt-3 max-w-2xl text-[17px] text-ink/80">{mostPopular.description}</p>}
          <div className="mt-6 flex flex-wrap items-end gap-8">
            <div>
              <p className="font-display text-4xl font-bold tabular-nums">{mostPopular.stargazers_count.toLocaleString()}</p>
              <p className="text-sm text-haze">stars</p>
            </div>
            <div>
              <p className="font-display text-4xl font-bold tabular-nums">{mostPopular.forks_count.toLocaleString()}</p>
              <p className="text-sm text-haze">forks</p>
            </div>
            {mostPopular.language && (
              <div>
                <p className="flex items-center gap-2 font-display text-xl font-semibold">
                  <span className="h-3 w-3 rounded-full" style={{ background: languageColor(mostPopular.language) }} />
                  {mostPopular.language}
                </p>
                <p className="text-sm text-haze">language</p>
              </div>
            )}
          </div>
        </RepoLink>
      </Reveal>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {others.length > 0 && (
          <Reveal delay={0.35}>
            <h3 className="mb-3 flex items-center gap-2 font-display text-base font-semibold">
              <Star className="h-4 w-4 text-violet-soft" aria-hidden /> Also top-starred
            </h3>
            <ul className="space-y-3">
              {others.map((r) => (
                <li key={r.name}>
                  <RepoLink repo={r} className="panel block rounded-2xl p-4 transition hover:bg-white/[0.06]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate font-mono text-[15px] font-medium">{r.name}</span>
                      {r.html_url && <ExternalLink className="h-4 w-4 shrink-0 text-haze group-hover:text-ink" aria-hidden />}
                    </div>
                    {r.description && <p className="mt-1 line-clamp-2 text-sm text-ink/70">{r.description}</p>}
                    <div className="mt-2">
                      <Meta repo={r} />
                    </div>
                  </RepoLink>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal delay={0.5} className={others.length ? '' : 'md:col-span-2'}>
          <h3 className="mb-3 flex items-center gap-2 font-display text-base font-semibold">
            <Clock className="h-4 w-4 text-violet-soft" aria-hidden /> Recently pushed
          </h3>
          <ul className="panel divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
            {recent.map((r) => (
              <li key={r.name}>
                <RepoLink repo={r} className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-white/[0.05]">
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-[15px]">{r.name}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-sm text-haze">
                      {r.language && <span className="h-2 w-2 rounded-full" style={{ background: languageColor(r.language) }} />}
                      {r.language || 'No language'} · {timeAgo(r.pushed_at)}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-sm text-haze">
                    <Star className="h-3.5 w-3.5" aria-hidden />
                    {r.stargazers_count}
                  </span>
                </RepoLink>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  )
}
