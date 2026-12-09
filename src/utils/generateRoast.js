// Rule-based roasts and compliments. No AI API needed.

function vars(stats) {
  const top = stats.languages.list[0]
  return {
    repos: stats.lifetime.publicRepos,
    stars: stats.lifetime.stars,
    forks: stats.lifetime.forkedRepos,
    noDesc: stats.repos.noDescription,
    stale: stats.repos.stale,
    topLang: top?.name ?? '',
    topLangPct: top ? Math.round(top.pct) : 0,
    langCount: stats.languages.list.length,
    contributions: stats.yearly.contributions ?? 0,
    nightPct: stats.activity ? Math.round(stats.activity.nightShare * 100) : 0,
    followers: stats.profile.followers,
    following: stats.profile.following,
    streak: stats.calendar?.longestStreak ?? 0,
    prs: stats.yearly.prs ?? 0,
    years: Math.floor(stats.profile.accountYears),
    topRepo: stats.repos.mostPopular?.name ?? '',
    topRepoStars: stats.repos.mostPopular?.stargazers_count ?? 0,
  }
}

const roastRules = {
  manyReposFewStars: (v) => v.repos >= 10 && v.stars < v.repos,
  missingDescriptions: (v) => v.noDesc >= 3,
  oneLanguageDominates: (v, s) => s.languages.list.length >= 1 && v.topLangPct >= 60 && s.languages.totalWithLanguage >= 4,
  staleRepos: (v) => v.stale >= 4,
  noBio: (v, s) => !s.profile.bio,
  lowContributions: (v, s) => s.yearly.contributions != null && v.contributions < 50,
  highContributions: (v, s) => s.yearly.contributions != null && v.contributions >= 1500,
  nightOwl: (v, s) => s.activity && s.activity.count >= 15 && v.nightPct >= 35,
  forkHeavy: (v) => v.forks >= 5,
  followingMoreThanFollowers: (v) => v.following > v.followers * 2 && v.following >= 20,
}

const complimentRules = {
  stars: (v) => v.stars >= 10,
  polyglot: (v) => v.langCount >= 4,
  streak: (v) => v.streak >= 7,
  prs: (v) => v.prs >= 5,
  veteran: (v) => v.years >= 4,
  popularRepo: (v) => v.topRepoStars >= 5,
}

const fill = (text, v) => text.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? '').toLocaleString())

function pick(templates, rules, v, stats, max) {
  const out = templates.filter((t) => rules[t.rule]?.(v, stats)).map((t) => fill(t.text, v))
  if (!out.length) {
    const fb = templates.find((t) => t.rule === 'fallback')
    if (fb) out.push(fill(fb.text, v))
  }
  return out.slice(0, max)
}

export function generateRoast(stats, templates) {
  const v = vars(stats)
  return {
    roasts: pick(templates.roasts, roastRules, v, stats, 4),
    compliments: pick(templates.compliments, complimentRules, v, stats, 4),
  }
}
