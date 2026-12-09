import { useEffect, useState } from 'react'
import { fetchLite, GithubError, USERNAME_RE } from '../services/githubApi.js'
import { buildProfile } from './useGithubProfile.js'

// Loads several profiles (lite fetch) for Compare and Leaderboard.
// Returns one entry per username: { username, status, data, error }.
export function useProfiles(usernames, year, { contributions = true } = {}) {
  const key = usernames.join(',') + ':' + year
  const [results, setResults] = useState([])

  useEffect(() => {
    if (!usernames.length) return setResults([])
    let cancelled = false
    setResults(usernames.map((u) => ({ username: u, status: 'loading' })))

    usernames.forEach(async (u, i) => {
      let entry
      try {
        if (!USERNAME_RE.test(u)) throw new GithubError('invalid', `“${u}” isn’t a valid GitHub username.`)
        const raw = await fetchLite(u, year, { contributions })
        entry = { username: u, status: 'ready', data: await buildProfile(raw) }
      } catch (e) {
        entry = { username: u, status: 'error', error: e instanceof GithubError ? e : new GithubError('network', 'Could not load this profile.') }
      }
      if (!cancelled) setResults((prev) => prev.map((r, j) => (j === i ? entry : r)))
    })

    return () => {
      cancelled = true
    }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  return results
}

export function errorText(e) {
  if (!e) return ''
  if (e.kind === 'not-found') return 'No GitHub user with this username.'
  if (e.kind === 'rate-limit')
    return `GitHub’s free hourly limit was reached${e.resetAt ? `. It resets at ${e.resetAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}.`
  return e.message
}
