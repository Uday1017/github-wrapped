import { MONTHS, WEEKDAYS } from './calculateStats.js'

// Badges unlocked from real data. `known: false` means GitHub didn't give us the data to check.
export function generateAchievements(s) {
  const cal = s.calendar
  const contrib = s.yearly.contributions
  const list = [
    { id: 'first', emoji: '🌱', title: 'Hello, World', desc: 'Published a public repository', known: true, ok: s.lifetime.publicRepos >= 1 },
    { id: 'century', emoji: '💯', title: 'Century Club', desc: '100+ contributions this year', known: contrib != null, ok: contrib >= 100 },
    { id: 'thousand', emoji: '🚀', title: 'Thousand Club', desc: '1,000+ contributions this year', known: contrib != null, ok: contrib >= 1000 },
    { id: 'streak7', emoji: '🔥', title: 'On Fire', desc: '7-day contribution streak', known: !!cal, ok: cal?.longestStreak >= 7 },
    { id: 'streak30', emoji: '☄️', title: 'Unstoppable', desc: '30-day contribution streak', known: !!cal, ok: cal?.longestStreak >= 30 },
    { id: 'stars', emoji: '⭐', title: 'Star Magnet', desc: '100+ stars across your repos', known: true, ok: s.lifetime.stars >= 100 },
    { id: 'forks', emoji: '🍴', title: 'Fork Favourite', desc: '10+ forks of your work', known: true, ok: s.lifetime.forksReceived >= 10 },
    { id: 'poly', emoji: '🌐', title: 'Polyglot', desc: '5+ languages across repos', known: true, ok: s.languages.list.length >= 5 },
    { id: 'pr', emoji: '🔀', title: 'PR Machine', desc: '25+ pull requests this year', known: s.yearly.prs != null, ok: s.yearly.prs >= 25 },
    { id: 'issues', emoji: '🐛', title: 'Bug Hunter', desc: '10+ issues opened this year', known: s.yearly.issues != null, ok: s.yearly.issues >= 10 },
    { id: 'owl', emoji: '🦉', title: 'Moonlighter', desc: '30%+ of activity after 10pm', known: !!s.activity, ok: s.activity?.nightShare >= 0.3 },
    { id: 'weekend', emoji: '🛹', title: 'Weekend Warrior', desc: '35%+ of contributions on weekends', known: !!cal, ok: cal?.weekendShare >= 0.35 },
    { id: 'builder', emoji: '🏗️', title: 'Fresh Starts', desc: '3+ new repos this year', known: true, ok: s.yearly.reposCreated >= 3 },
    { id: 'veteran', emoji: '🎖️', title: 'Veteran', desc: '5+ years on GitHub', known: true, ok: s.profile.accountYears >= 5 },
    { id: 'crowd', emoji: '📣', title: 'Crowd Puller', desc: '100+ followers', known: true, ok: s.profile.followers >= 100 },
    { id: 'daily', emoji: '📅', title: 'Daily Driver', desc: 'Active on half the days so far', known: !!cal, ok: cal ? cal.activeDays / cal.elapsedDays >= 0.5 : false },
  ]
  return list.map((a) => ({ ...a, ok: a.known && !!a.ok }))
}

function hourLabel(h) {
  const suffix = h < 12 ? 'am' : 'pm'
  const hr = h % 12 === 0 ? 12 : h % 12
  return `${hr}${suffix}`
}
export { hourLabel }

// True, data-backed observations phrased for fun.
export function generateFunFacts(s) {
  const facts = []
  const cal = s.calendar
  if (cal && cal.total > 0) {
    const perActive = cal.total / Math.max(1, cal.activeDays)
    facts.push({ big: perActive.toFixed(1), text: 'contributions on an average active day' })
    const weeks = cal.elapsedDays / 7
    facts.push({ big: (cal.total / weeks).toFixed(1), text: 'contributions per week, on average' })
    if (cal.busiestWeekday != null) facts.push({ big: WEEKDAYS[cal.busiestWeekday], text: 'is your power day of the week' })
    const quiet = cal.elapsedDays - cal.activeDays
    facts.push({ big: quiet.toLocaleString(), text: `rest days taken in ${s.year}. Recharging counts too.` })
    if (cal.mostActiveMonth != null) {
      const share = Math.round((cal.monthTotals[cal.mostActiveMonth] / cal.total) * 100)
      facts.push({ big: `${share}%`, text: `of your year happened in ${MONTHS[cal.mostActiveMonth]}` })
    }
  }
  if (s.activity?.peakHour != null) facts.push({ big: hourLabel(s.activity.peakHour), text: 'is when you’re most active (your local time)' })
  if (s.lifetime.ownedRepos > 0) {
    const avg = s.lifetime.stars / s.lifetime.ownedRepos
    facts.push({ big: avg.toFixed(1), text: 'stars per repository, on average' })
  }
  if (s.timeline.firstRepo) {
    const age = Math.floor((Date.now() - new Date(s.timeline.firstRepo.created_at)) / (365.25 * 86400000))
    if (age >= 1) facts.push({ big: `${age} yr${age === 1 ? '' : 's'}`, text: `since your oldest public repo, ${s.timeline.firstRepo.name}` })
  }
  const days = Math.floor(s.profile.accountYears * 365.25)
  facts.push({ big: days.toLocaleString(), text: 'days since you joined GitHub' })
  return facts.slice(0, 8)
}
