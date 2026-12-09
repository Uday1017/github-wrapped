// All requests go straight from the browser to free public APIs. No keys, no backend.
const GITHUB = 'https://api.github.com'
// Free, open-source contribution-calendar API (https://github.com/grubersjoe/github-contributions-api).
// GitHub's REST API does not expose the contribution calendar without a token, so this fills that gap.
const CONTRIBUTIONS = 'https://github-contributions-api.jogruber.de/v4'

const CACHE_PREFIX = 'ghw:cache:'
const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour

export class GithubError extends Error {
  constructor(kind, message, extra = {}) {
    super(message)
    this.kind = kind // 'not-found' | 'rate-limit' | 'network' | 'invalid'
    Object.assign(this, extra)
  }
}

export const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i

async function gh(path) {
  let res
  try {
    res = await fetch(`${GITHUB}${path}`, { headers: { Accept: 'application/vnd.github+json' } })
  } catch {
    throw new GithubError('network', 'Could not reach GitHub. Check your connection and try again.')
  }
  if (res.status === 404) throw new GithubError('not-found', 'No GitHub user with that username.')
  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get('x-ratelimit-remaining')
    const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000
    // Public, unauthenticated 403s from GitHub are nearly always the hourly limit.
    if (remaining === '0' || remaining === null || res.status === 429) {
      throw new GithubError('rate-limit', 'GitHub’s free hourly limit for your network has been used up.', {
        resetAt: reset ? new Date(reset) : null,
      })
    }
  }
  if (!res.ok) throw new GithubError('network', `GitHub returned an error (${res.status}).`)
  return res.json()
}

// Optional calls: a failure returns null instead of breaking the whole Wrapped.
async function soft(promise) {
  try {
    return await promise
  } catch (e) {
    if (e?.kind === 'rate-limit') return null
    return null
  }
}

export async function fetchUser(username) {
  return gh(`/users/${encodeURIComponent(username)}`)
}

export async function fetchRepos(username, publicRepos) {
  const pages = Math.min(3, Math.max(1, Math.ceil((publicRepos || 1) / 100)))
  const all = []
  for (let page = 1; page <= pages; page++) {
    const batch = await gh(`/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed&page=${page}`)
    all.push(...batch)
    if (batch.length < 100) break
  }
  return all
}

export async function fetchEvents(username) {
  return soft(gh(`/users/${encodeURIComponent(username)}/events/public?per_page=100`))
}

async function searchCount(q) {
  const data = await soft(gh(`/search/issues?q=${encodeURIComponent(q)}&per_page=1`))
  return data ? data.total_count : null
}

export async function fetchYearlySearch(username, year) {
  const range = `${year}-01-01..${year}-12-31`
  const [prs, issues] = await Promise.all([
    searchCount(`author:${username} type:pr created:${range}`),
    searchCount(`author:${username} type:issue created:${range}`),
  ])
  return { prs, issues }
}

export async function fetchContributions(username, year) {
  try {
    const res = await fetch(`${CONTRIBUTIONS}/${encodeURIComponent(username)}?y=${year}`)
    if (!res.ok) return null
    const data = await res.json()
    if (!Array.isArray(data?.contributions)) return null
    return { total: data.total?.[year] ?? null, days: data.contributions }
  } catch {
    return null
  }
}

// ---------- LocalStorage helpers (all wrapped: storage can be blocked) ----------
function lsGet(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: ignore */
  }
}

export function readCache(username, year) {
  const hit = lsGet(`${CACHE_PREFIX}${username.toLowerCase()}:${year}`)
  if (!hit || Date.now() - hit.at > CACHE_TTL_MS) return null
  return hit.data
}

export function writeCache(username, year, data) {
  lsSet(`${CACHE_PREFIX}${username.toLowerCase()}:${year}`, { at: Date.now(), data })
}

export function getRecent() {
  return lsGet('ghw:recent') || []
}

export function addRecent(profile) {
  const list = getRecent().filter((r) => r.login.toLowerCase() !== profile.login.toLowerCase())
  list.unshift({ login: profile.login, avatar: profile.avatar_url })
  lsSet('ghw:recent', list.slice(0, 6))
}

export function getPref(key, fallback) {
  const prefs = lsGet('ghw:prefs') || {}
  return prefs[key] ?? fallback
}

export function setPref(key, value) {
  const prefs = lsGet('ghw:prefs') || {}
  prefs[key] = value
  lsSet('ghw:prefs', prefs)
}

// ---------- One call to get everything ----------
export async function fetchEverything(username, year, onStep = () => {}) {
  const cached = readCache(username, year)
  if (cached) return cached

  onStep(0)
  const user = await fetchUser(username)
  onStep(1)
  const repos = await fetchRepos(user.login, user.public_repos)
  onStep(2)
  const [events, search, contributions] = await Promise.all([
    fetchEvents(user.login),
    fetchYearlySearch(user.login, year),
    fetchContributions(user.login, year),
  ])
  onStep(3)

  const raw = { user, repos, events, search, contributions, year, fetchedAt: new Date().toISOString() }
  writeCache(username, year, raw)
  addRecent(user)
  return raw
}

// Lighter fetch for Compare/Leaderboard/Explorer: 2 GitHub requests instead of ~6.
export async function fetchLite(username, year, { contributions = true } = {}) {
  const full = readCache(username, year)
  if (full) return full
  const liteKey = `lite:${username}`
  const cached = readCache(liteKey, year)
  if (cached && (!contributions || cached.contributions !== undefined)) return cached
  const user = await fetchUser(username)
  const [repos, contrib] = await Promise.all([
    fetchRepos(user.login, user.public_repos),
    contributions ? fetchContributions(user.login, year) : Promise.resolve(undefined),
  ])
  const raw = { user, repos, events: null, search: null, contributions: contrib, year, lite: true }
  writeCache(liteKey, year, raw)
  return raw
}

let staticCache = {}
export async function loadStatic(name) {
  if (!staticCache[name]) {
    staticCache[name] = fetch(`/data/${name}.json`).then((r) => {
      if (!r.ok) throw new Error(`Missing /data/${name}.json`)
      return r.json()
    })
  }
  return staticCache[name]
}
