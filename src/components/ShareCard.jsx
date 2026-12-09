import { forwardRef } from 'react'
import Avatar from './Avatar.jsx'
import { buildWeeks, HEAT } from './Heatmap.jsx'
import { languageColor } from '../utils/languageColors.js'

export const CARD_W = 400
export const CARD_H = 500

export const THEMES = {
  nebula: { name: 'Nebula', bg: 'linear-gradient(160deg, #2a1160 0%, #0b0716 45%, #0a1838 100%)', glowA: '#9D4DFF', glowB: '#2E7BFF', accent: '#d9b8ff' },
  aurora: { name: 'Aurora', bg: 'linear-gradient(160deg, #0a2a4a 0%, #050b14 50%, #0b3a34 100%)', glowA: '#2E7BFF', glowB: '#5EE6C9', accent: '#a6f2e2' },
  sunset: { name: 'Sunset', bg: 'linear-gradient(160deg, #4a1035 0%, #12060f 50%, #3d1a08 100%)', glowA: '#FF7AC6', glowB: '#FF8A4C', accent: '#ffc2e3' },
}

function MiniHeatmap({ days, year, accent }) {
  const weeks = buildWeeks(days, year)
  const cell = 4.6
  const gap = 1.6
  return (
    <div className="flex" style={{ gap }}>
      {weeks.map((w, i) => (
        <div key={i} className="flex flex-col" style={{ gap }}>
          {w.map((d) => (
            <span
              key={d.date}
              style={{
                width: cell,
                height: cell,
                borderRadius: 1.2,
                background: !d.inYear ? 'transparent' : d.future ? 'rgba(255,255,255,0.03)' : d.level === 4 ? accent : HEAT[d.level],
              }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

const ShareCard = forwardRef(function ShareCard({ data, theme = 'nebula', hideAvatarImage = false }, ref) {
  const t = THEMES[theme] || THEMES.nebula
  const { profile, personality, languages, repos, yearly, calendar, year } = data
  const lang = languages.list[0]
  const top = repos.mostPopular
  const link = profile.url ? profile.url.replace(/^https?:\/\//, '') : `github.com/${profile.login}`

  const stats = [
    { label: `Contributions in ${year}`, value: yearly.contributions != null ? yearly.contributions.toLocaleString() : '—' },
    { label: 'Favourite language', value: lang ? lang.name : '—', dot: lang ? languageColor(lang.name) : null },
    { label: 'Top repository', value: top ? top.name : '—', sub: top ? `★ ${top.stargazers_count.toLocaleString()}` : null },
    { label: 'Longest streak', value: calendar ? `${calendar.longestStreak} days` : '—' },
  ]

  return (
    <div
      ref={ref}
      className="relative overflow-hidden text-white"
      style={{ width: CARD_W, height: CARD_H, background: t.bg, borderRadius: 28, fontFamily: '"Instrument Sans Variable", system-ui, sans-serif' }}
    >
      <div className="absolute -left-16 -top-20 h-64 w-64 rounded-full" style={{ background: t.glowA, opacity: 0.45, filter: 'blur(60px)' }} />
      <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full" style={{ background: t.glowB, opacity: 0.35, filter: 'blur(70px)' }} />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />
      <div className="absolute inset-0 rounded-[28px] border border-white/15" />

      <div className="relative flex h-full flex-col p-7">
        <div className="flex items-center justify-between">
          <span className="font-display text-[11px] font-bold tracking-tight">GitHub Wrapped</span>
          <span className="rounded-full border border-white/20 px-2.5 py-0.5 font-mono text-[11px]">{year}</span>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <Avatar src={hideAvatarImage ? null : profile.avatar} name={profile.name} size={52} />
          <div className="min-w-0">
            <p className="truncate font-display text-[17px] font-bold leading-tight">{profile.name}</p>
            <p className="truncate font-mono text-[12px] text-white/65">@{profile.login}</p>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[12px] text-white/60">Developer personality</p>
          <p className="mt-1 flex items-center gap-2 font-display text-[26px] font-extrabold leading-[1.05] tracking-[-0.03em]">
            <span className="text-[28px]">{personality.badge}</span>
            <span>{personality.title.replace(/^The /, '')}</span>
          </p>
          <p className="mt-2 text-[13px] italic leading-snug" style={{ color: t.accent }}>
            “{personality.tagline}”
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
              <p className="text-[10.5px] text-white/55">{s.label}</p>
              <p className="mt-0.5 flex items-center gap-1.5 truncate font-display text-[15px] font-bold">
                {s.dot && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.dot }} />}
                <span className="truncate">{s.value}</span>
              </p>
              {s.sub && <p className="text-[10.5px] text-white/55">{s.sub}</p>}
            </div>
          ))}
        </div>

        <div className="mt-auto">
          {calendar && (
            <div className="mb-3 opacity-95">
              <MiniHeatmap days={calendar.days} year={year} accent={t.accent} />
            </div>
          )}
          <div className="flex items-center justify-between text-[11px] text-white/60">
            <span className="font-mono">{link}</span>
            <span>Get yours ↓</span>
          </div>
          <p className="mt-1 font-mono text-[11px] text-white/80">github-wrapped.udaygundu17.workers.dev</p>
        </div>
      </div>
    </div>
  )
})

export default ShareCard
