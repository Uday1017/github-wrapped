import { ExternalLink, MapPin, CalendarDays } from 'lucide-react'
import Avatar from '../components/Avatar.jsx'
import Reveal from '../components/Reveal.jsx'
import AnimatedCounter from '../components/AnimatedCounter.jsx'
import { useViewport } from '../hooks/useViewport.js'

function intro(p) {
  const joined = p.createdAt.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const years = Math.floor(p.accountYears)
  const tenure =
    years >= 1 ? `that's ${years} year${years === 1 ? '' : 's'} of building in public` : 'and you’re just getting started'
  const repos = p.publicRepos === 0 ? 'no public repositories yet' : `${p.publicRepos.toLocaleString()} public repositor${p.publicRepos === 1 ? 'y' : 'ies'}`
  const crowd =
    p.followers >= 1000
      ? `${p.followers.toLocaleString()} people follow your every push.`
      : p.followers >= 50
        ? `${p.followers.toLocaleString()} followers are keeping an eye on what you ship.`
        : p.followers > 0
          ? `A small, loyal crowd of ${p.followers} follow along.`
          : 'Your audience is still loading.'
  return `You joined GitHub in ${joined}, ${tenure}. Since then you've put out ${repos}. ${crowd}`
}

export default function DeveloperIdentity({ data }) {
  const p = data.profile
  const { w } = useViewport()
  const size = w < 640 ? 112 : w < 1024 ? 160 : 200

  const stats = [
    { label: 'Public repos', value: p.publicRepos },
    { label: 'Followers', value: p.followers },
    { label: 'Following', value: p.following },
  ]

  return (
    <div className="grid items-center gap-8 md:grid-cols-[auto,minmax(0,1fr)] md:gap-14">
      <Reveal delay={0.05} className="flex justify-center md:justify-start">
        <div className="relative">
          <div className="absolute -inset-6 rounded-full bg-violet/40 blur-3xl" aria-hidden />
          <Avatar src={p.avatar} name={p.name} size={size} className="relative" />
        </div>
      </Reveal>

      <div className="text-center md:text-left">
        <Reveal delay={0.15}>
          <p className="text-lg text-haze">Meet</p>
        </Reveal>
        <Reveal delay={0.25}>
          <h2 className="display mt-1 break-words text-[clamp(2.4rem,8vw,6rem)]">{p.name}</h2>
        </Reveal>
        <Reveal delay={0.35} className="mt-3 flex flex-wrap items-center justify-center gap-2 md:justify-start">
          <span className="chip font-mono">@{p.login}</span>
          <span className="chip">
            <CalendarDays className="h-3.5 w-3.5 text-violet-soft" aria-hidden />
            Joined {p.createdAt.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
          {p.location && (
            <span className="chip">
              <MapPin className="h-3.5 w-3.5 text-violet-soft" aria-hidden />
              {p.location}
            </span>
          )}
        </Reveal>
        {p.bio && (
          <Reveal delay={0.45}>
            <p className="mx-auto mt-5 max-w-xl text-lg italic text-ink/80 md:mx-0">“{p.bio}”</p>
          </Reveal>
        )}
        <Reveal delay={0.6}>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-ink/75 md:mx-0">{intro(p)}</p>
        </Reveal>

        <Reveal delay={0.75} className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:max-w-xl">
          {stats.map((s, i) => (
            <div key={s.label} className="bg-void/70 px-3 py-4 backdrop-blur sm:px-5">
              <AnimatedCounter value={s.value} delay={0.9 + i * 0.1} className="font-display text-2xl font-bold sm:text-3xl" />
              <p className="mt-1 text-[13px] text-haze sm:text-sm">{s.label}</p>
            </div>
          ))}
        </Reveal>

        {p.url && (
          <Reveal delay={0.9} className="mt-6">
            <a href={p.url} target="_blank" rel="noreferrer" className="btn-ghost text-sm">
              View profile on GitHub <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          </Reveal>
        )}
      </div>
    </div>
  )
}
