import { WEEKDAYS } from './calculateStats.js'

export function hashString(s) {
  let h = 2166136261
  for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
  return h
}

const pct = (x) => `${Math.round(x * 100)}%`

// Each rule returns a score 0..1+ and the evidence that supports it.
// Playful, not scientific: the highest score wins.
function candidates(stats) {
  const { calendar, activity, languages, lifetime, yearly } = stats
  const list = []

  if (activity && activity.count >= 15) {
    list.push({
      key: 'night-owl',
      score: (activity.nightShare - 0.18) / 0.25,
      evidence: [`${pct(activity.nightShare)} of recent activity between 10pm and 5am`, `${activity.count} recent public events analysed`],
    })
  }

  if (calendar && calendar.total >= 20) {
    list.push({
      key: 'weekend-hacker',
      score: (calendar.weekendShare - 0.29) / 0.15,
      evidence: [`${pct(calendar.weekendShare)} of contributions on Saturdays and Sundays`, `Busiest weekday: ${WEEKDAYS[calendar.busiestWeekday]}`],
    })
    const consistency = calendar.activeDays / Math.max(1, calendar.elapsedDays)
    list.push({
      key: 'consistent-builder',
      score: Math.max((consistency - 0.25) / 0.3, (calendar.longestStreak - 7) / 20),
      evidence: [`Active on ${calendar.activeDays} of ${calendar.elapsedDays} days`, `Longest streak: ${calendar.longestStreak} days`],
    })
  }

  const langCount = languages.list.length
  list.push({
    key: 'polyglot-developer',
    score: (langCount - 3.5) / 3,
    evidence: [`${langCount} languages across public repos`, languages.list.slice(0, 3).map((l) => l.name).join(', ')],
  })

  list.push({
    key: 'repository-collector',
    score: (lifetime.publicRepos - 20) / 25,
    evidence: [`${lifetime.publicRepos} public repositories`, `${lifetime.stars} stars collected along the way`],
  })

  const prs = yearly.prs ?? 0
  const ext = activity?.externalShare ?? 0
  list.push({
    key: 'open-source-explorer',
    score: Math.max((prs - 8) / 20, (ext - 0.25) / 0.3),
    evidence: [
      yearly.prs != null ? `${prs} pull requests opened in ${stats.year}` : 'Pull request count unavailable',
      activity ? `${pct(ext)} of recent activity in other people's repos` : 'Activity spread across projects',
    ],
  })

  return list
}

export function generatePersonality(stats, personalities) {
  const ranked = candidates(stats).sort((a, b) => b.score - a.score)
  const best = ranked[0] && ranked[0].score > 0 ? ranked[0] : { key: 'code-wanderer', score: 0, evidence: [] }
  const p = personalities[best.key]
  const seed = hashString(`${stats.profile.login}:${stats.year}`)
  return {
    key: best.key,
    title: p.title,
    badge: p.badge,
    gradient: p.gradient,
    description: p.description,
    tagline: p.taglines[seed % p.taglines.length],
    evidence: best.evidence.length
      ? best.evidence
      : [`${stats.lifetime.publicRepos} public repositories`, `On GitHub since ${stats.profile.createdAt.getFullYear()}`],
    runnersUp: ranked
      .slice(1, 3)
      .filter((r) => r.score > 0)
      .map((r) => personalities[r.key].title),
  }
}
