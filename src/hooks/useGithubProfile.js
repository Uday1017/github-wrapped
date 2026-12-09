import { useCallback, useEffect, useState } from 'react'
import { fetchEverything, loadStatic, GithubError, USERNAME_RE } from '../services/githubApi.js'
import { calculateStats, buildDemoRaw } from '../utils/calculateStats.js'
import { generatePersonality } from '../utils/generatePersonality.js'
import { generateRoast } from '../utils/generateRoast.js'
import { generateAchievements, generateFunFacts } from '../utils/achievements.js'

// Turns raw API data into everything the screens need.
export async function buildProfile(raw) {
  const [personalities, roastTemplates] = await Promise.all([loadStatic('personalities'), loadStatic('roast-templates')])
  const stats = calculateStats(raw)
  stats.personality = generatePersonality(stats, personalities)
  stats.roast = generateRoast(stats, roastTemplates)
  stats.achievements = generateAchievements(stats)
  stats.funFacts = generateFunFacts(stats)
  return stats
}

export function useGithubProfile(username, year, { demo = false } = {}) {
  const [state, setState] = useState({ status: 'loading', step: 0, data: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const set = (s) => !cancelled && setState((prev) => ({ ...prev, ...s }))
    set({ status: 'loading', step: 0, data: null, error: null })

    ;(async () => {
      try {
        const started = Date.now()
        let raw
        if (demo) {
          const demoData = await loadStatic('demo-profile')
          raw = buildDemoRaw(demoData, year)
          set({ step: 2 })
        } else {
          if (!USERNAME_RE.test(username || '')) {
            throw new GithubError('invalid', 'That doesn’t look like a GitHub username.')
          }
          raw = await fetchEverything(username, year, (step) => set({ step }))
        }
        const stats = await buildProfile(raw)

        // Let the loading sequence breathe a little: it's part of the show.
        const wait = Math.max(0, 1400 - (Date.now() - started))
        await new Promise((r) => setTimeout(r, wait))
        set({ status: 'ready', step: 4, data: stats })
      } catch (error) {
        console.warn(error)
        set({
          status: 'error',
          error: error instanceof GithubError ? error : new GithubError('network', 'Something went wrong while building your Wrapped.'),
        })
      }
    })()

    return () => {
      cancelled = true
    }
  }, [username, year, demo, attempt])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])
  return { ...state, retry }
}
