import { languageColor } from './languageColors.js'

const DAY = 86400000

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// "2026-03-04" -> weekday/month without timezone surprises
function parseDay(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function analyseCalendar(contrib) {
  if (!contrib || !contrib.days?.length) return null
  const today = todayISO()
  const days = contrib.days.filter((d) => d.date <= today).sort((a, b) => (a.date < b.date ? -1 : 1))
  if (!days.length) return null

  const monthTotals = Array(12).fill(0)
  const weekdayTotals = Array(7).fill(0)
  let total = 0
  let activeDays = 0
  let busiest = null
  let longest = 0
  let run = 0
  let longestEnd = null

  for (const d of days) {
    const date = parseDay(d.date)
    monthTotals[date.getMonth()] += d.count
    weekdayTotals[date.getDay()] += d.count
    total += d.count
    if (d.count > 0) {
      activeDays++
      run++
      if (run > longest) {
        longest = run
        longestEnd = d.date
      }
    } else run = 0
    if (!busiest || d.count > busiest.count) busiest = d
  }

  // Current streak: ending today, or yesterday if today has nothing yet
  let current = 0
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++
    else if (i === days.length - 1) continue
    else break
  }

  const weekendShare = total ? (weekdayTotals[0] + weekdayTotals[6]) / total : 0
  const mostActiveMonth = total ? monthTotals.indexOf(Math.max(...monthTotals)) : null
  const busiestWeekday = total ? weekdayTotals.indexOf(Math.max(...weekdayTotals)) : null

  return {
    days: contrib.days, // full year incl. future (shown as empty)
    total: contrib.total ?? total,
    elapsedDays: days.length,
    activeDays,
    longestStreak: longest,
    longestEnd,
    currentStreak: current,
    busiestDay: busiest && busiest.count > 0 ? busiest : null,
    monthTotals,
    weekdayTotals,
    weekendShare,
    mostActiveMonth,
    busiestWeekday,
  }
}

function analyseEvents(events, login, presetHours) {
  if (presetHours) {
    const total = presetHours.reduce((a, b) => a + b, 0)
    const night = [22, 23, 0, 1, 2, 3, 4].reduce((a, h) => a + presetHours[h], 0)
    return { hours: presetHours, count: total, nightShare: total ? night / total : 0, externalShare: 0.3, peakHour: presetHours.indexOf(Math.max(...presetHours)) }
  }
  if (!events || !events.length) return null
  const hours = Array(24).fill(0)
  let external = 0
  for (const e of events) {
    hours[new Date(e.created_at).getHours()]++
    const owner = e.repo?.name?.split('/')[0]
    if (owner && owner.toLowerCase() !== login.toLowerCase()) external++
  }
  const night = [22, 23, 0, 1, 2, 3, 4].reduce((a, h) => a + hours[h], 0)
  return {
    hours,
    count: events.length,
    nightShare: night / events.length,
    externalShare: external / events.length,
    peakHour: hours.indexOf(Math.max(...hours)),
  }
}

function analyseLanguages(owned) {
  const counts = {}
  const stars = {}
  for (const r of owned) {
    if (!r.language) continue
    counts[r.language] = (counts[r.language] || 0) + 1
    stars[r.language] = (stars[r.language] || 0) + (r.stargazers_count || 0)
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  const list = Object.entries(counts)
    .map(([name, count]) => ({ name, count, pct: total ? (count / total) * 100 : 0, color: languageColor(name) }))
    .sort((a, b) => b.count - a.count || stars[b.name] - stars[a.name] || a.name.localeCompare(b.name))

  // Chart data: top 5 + "Other"
  const chart = list.slice(0, 5).map((l) => ({ ...l }))
  const rest = list.slice(5)
  if (rest.length) {
    const count = rest.reduce((a, l) => a + l.count, 0)
    chart.push({ name: 'Other', count, pct: (count / total) * 100, color: '#4B4757' })
  }
  return { list, chart, totalWithLanguage: total }
}

function analyseTimeline(owned, createdAt) {
  const first = Math.min(createdAt.getFullYear(), ...owned.map((r) => new Date(r.created_at).getFullYear()))
  const last = new Date().getFullYear()
  const seen = new Set()
  const byYear = []
  const sorted = [...owned].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  for (let y = first; y <= last; y++) {
    const created = sorted.filter((r) => new Date(r.created_at).getFullYear() === y)
    const newLangs = []
    for (const r of created) {
      if (r.language && !seen.has(r.language)) {
        seen.add(r.language)
        newLangs.push(r.language)
      }
    }
    byYear.push({ year: y, created: created.length, newLangs })
  }
  return { byYear, firstRepo: sorted[0] || null, newestRepo: sorted[sorted.length - 1] || null }
}

export function calculateStats(raw) {
  const { user, repos = [], events, search, contributions, year } = raw
  const now = Date.now()
  const owned = repos.filter((r) => !r.fork)
  const forks = repos.filter((r) => r.fork)

  const stars = owned.reduce((a, r) => a + (r.stargazers_count || 0), 0)
  const forksReceived = owned.reduce((a, r) => a + (r.forks_count || 0), 0)

  const byStars = [...owned].sort(
    (a, b) => b.stargazers_count - a.stargazers_count || b.forks_count - a.forks_count || new Date(b.pushed_at) - new Date(a.pushed_at),
  )
  const recent = [...owned].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
  const mostPopular = byStars[0] || null

  const calendar = analyseCalendar(contributions)
  const activity = analyseEvents(events, user.login, raw.activityHours)
  const languages = analyseLanguages(owned)

  const createdAt = new Date(user.created_at)
  const accountYears = Math.max(0, (now - createdAt.getTime()) / (365.25 * DAY))
  const reposCreatedThisYear = owned.filter((r) => new Date(r.created_at).getFullYear() === Number(year)).length
  const reposPushedThisYear = owned.filter((r) => new Date(r.pushed_at).getFullYear() === Number(year)).length

  return {
    isDemo: !!raw.isDemo,
    year: Number(year),
    profile: {
      login: user.login,
      name: user.name || user.login,
      avatar: user.avatar_url,
      bio: user.bio,
      createdAt,
      accountYears,
      publicRepos: user.public_repos,
      followers: user.followers,
      following: user.following,
      url: user.html_url,
      location: user.location,
      company: user.company,
    },
    lifetime: {
      stars,
      forksReceived,
      publicRepos: user.public_repos,
      ownedRepos: owned.length,
      forkedRepos: forks.length,
    },
    yearly: {
      contributions: calendar ? calendar.total : null,
      prs: search?.prs ?? null,
      issues: search?.issues ?? null,
      mostActiveMonth: calendar?.mostActiveMonth ?? null,
      reposCreated: reposCreatedThisYear,
      reposPushed: reposPushedThisYear,
    },
    languages,
    repos: {
      top: byStars.slice(0, 3),
      recent: recent.slice(0, 3),
      mostPopular,
      noDescription: owned.filter((r) => !r.description).length,
      stale: owned.filter((r) => now - new Date(r.pushed_at).getTime() > 365 * DAY).length,
    },
    calendar,
    activity,
    timeline: analyseTimeline(owned, createdAt),
    _repos: repos,
  }
}

// ---------- Demo data generation (deterministic) ----------
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildDemoRaw(demo, year) {
  const rand = mulberry32(demo.calendar.seed + Number(year))
  const { baseRate, weekendBoost, busyMonths } = demo.calendar
  const days = []
  const start = new Date(Number(year), 0, 1)
  let mood = 1
  for (let d = new Date(start); d.getFullYear() === Number(year); d = new Date(d.getTime() + DAY + 3600000)) {
    d.setHours(0, 0, 0, 0)
    if (rand() < 0.08) mood = 0.3 + rand() * 1.4 // occasional busy/quiet phases
    const weekend = d.getDay() === 0 || d.getDay() === 6
    const busy = busyMonths.includes(d.getMonth())
    const p = Math.min(0.97, baseRate * mood * (weekend ? weekendBoost : 1) * (busy ? 1.25 : 1))
    const count = rand() < p ? 1 + Math.floor(rand() ** 2 * (busy ? 16 : 10) * mood) : 0
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (days.length && days[days.length - 1].date === iso) continue
    days.push({ date: iso, count, level: count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4 })
  }
  const today = todayISO()
  const total = days.filter((d) => d.date <= today).reduce((a, d) => a + d.count, 0)
  return {
    isDemo: true,
    year: Number(year),
    user: demo.profile,
    repos: demo.repos,
    events: null,
    activityHours: demo.activityHours,
    search: demo.yearly,
    contributions: { total, days },
  }
}
