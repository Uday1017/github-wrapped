import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Lock, Zap, Share2, Clock, Swords, Trophy, FolderSearch, ArrowUpRight } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import UsernameInput from '../components/UsernameInput.jsx'
import PixelYear from '../components/PixelYear.jsx'
import Aurora from '../components/Aurora.jsx'
import { getRecent } from '../services/githubApi.js'
import { useViewport } from '../hooks/useViewport.js'

const YEAR = new Date().getFullYear()

const CHAPTERS = [
  ['Developer identity', 'Who you are on GitHub, at a glance.'],
  ['Year in numbers', 'Contributions, PRs, issues and stars.'],
  ['Contribution journey', 'Every day of the year, as a heatmap.'],
  ['Coding rhythm', 'Early bird or midnight coder?'],
  ['Coding DNA', 'The languages your repos are made of.'],
  ['Coding timeline', 'Every year since your first repo.'],
  ['Best projects', 'Your most starred and freshest work.'],
  ['Fun facts', 'Surprising numbers from your year.'],
  ['Achievements', '16 badges to unlock.'],
  ['Coding personality', 'A playful read on how you build.'],
  ['Roast and redemption', 'Jokes and compliments from your stats.'],
  ['Your card', 'A poster made to post.'],
]

const TOOLS = [
  ['/compare', Swords, 'Compare two developers', 'Head-to-head on contributions, streaks, stars and languages.', 'from-violet/30 to-volt/10'],
  ['/leaderboard', Trophy, 'Build a leaderboard', 'Rank your friends or team. Share the link, the list is saved in it.', 'from-[#FFB347]/25 to-blush/10'],
  ['/explore', FolderSearch, 'Explore repositories', 'Search, filter and sort anyone’s public repos with a language map.', 'from-volt/30 to-[#5EE6C9]/10'],
]

export default function LandingPage() {
  const { w } = useViewport()
  const reduce = useReducedMotion()
  const [recent, setRecent] = useState([])
  useEffect(() => setRecent(getRecent()), [])

  const cell = w < 380 ? 10 : w < 640 ? 12 : w < 1024 ? 18 : 22
  const gap = w < 640 ? 2.5 : 4

  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  })

  return (
    <div className="grain relative min-h-[100dvh] overflow-x-hidden">
      <Aurora intensity={0.9} />
      <Navbar />

      <main className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-5 pb-20 pt-6 text-center sm:px-8 sm:pt-12">
        <PixelYear value={YEAR} cell={cell} gap={gap} className="mx-auto" />

        <motion.h1 {...rise(0.75)} className="display mt-10 max-w-4xl text-[clamp(2.3rem,7.2vw,5.6rem)] sm:mt-14">
          <span className="text-gradient">Your code. Your journey. Your year.</span>
        </motion.h1>

        <motion.p {...rise(0.9)} className="mt-6 max-w-xl text-[17px] text-ink/75 sm:text-lg">
          Discover what your GitHub activity says about you. Explore your coding habits, favourite languages, projects and
          developer personality.
        </motion.p>

        <motion.div {...rise(1.05)} className="mt-10 w-full max-w-2xl">
          <UsernameInput />
          {recent.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="flex items-center gap-1.5 text-sm text-haze">
                <Clock className="h-3.5 w-3.5" aria-hidden /> Recent
              </span>
              {recent.map((r) => (
                <Link key={r.login} to={`/u/${r.login}`} className="chip hover:bg-white/10">
                  {r.avatar && <img src={r.avatar} alt="" className="h-5 w-5 rounded-full" />}
                  <span className="font-mono text-[13px]">{r.login}</span>
                </Link>
              ))}
            </div>
          )}
          <p className="mt-5 text-sm text-haze">
            No username handy?{' '}
            <Link to="/demo" className="font-medium text-violet-soft underline decoration-violet/40 underline-offset-4 hover:decoration-violet-soft">
              Try the demo profile
            </Link>
          </p>
        </motion.div>

        <motion.ul {...rise(1.2)} className="mt-14 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-ink/70">
          <li className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-violet-soft" aria-hidden /> No login, public data only
          </li>
          <li className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-violet-soft" aria-hidden /> Ready in seconds
          </li>
          <li className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-violet-soft" aria-hidden /> A card made for sharing
          </li>
        </motion.ul>

        <section aria-labelledby="chapters" className="mt-24 w-full text-left sm:mt-32">
          <h2 id="chapters" className="display text-center text-[clamp(1.6rem,4vw,2.6rem)]">
            Twelve chapters. One story.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-center text-haze">
            Swipe, tap or use your arrow keys to move through your year.
          </p>
          <ol className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
            {CHAPTERS.map(([title, text], i) => (
              <li key={title} className="bg-void/80 p-6 backdrop-blur">
                <span className="font-mono text-sm text-violet-soft">{i + 1}/12</span>
                <h3 className="mt-3 font-display text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mt-1.5 text-[15px] text-haze">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="tools" className="mt-24 w-full text-left sm:mt-32">
          <h2 id="tools" className="display text-center text-[clamp(1.6rem,4vw,2.6rem)]">
            More ways to play
          </h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {TOOLS.map(([to, Icon, title, text, tint]) => (
              <li key={to}>
                <Link to={to} className={`group flex h-full flex-col rounded-3xl border border-white/[0.08] bg-gradient-to-br ${tint} p-6 transition hover:border-white/25`}>
                  <span className="flex items-center justify-between">
                    <Icon className="h-6 w-6 text-ink" aria-hidden />
                    <ArrowUpRight className="h-5 w-5 text-haze transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-bold tracking-tight">{title}</h3>
                  <p className="mt-2 text-[15px] text-ink/70">{text}</p>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-sm text-haze">
            Curious how it works?{' '}
            <Link to="/about" className="text-violet-soft underline decoration-violet/40 underline-offset-4">Read about the data and privacy</Link>
          </p>
        </section>
      </main>

      <footer className="relative z-10 mx-auto max-w-6xl px-5 pb-10 text-center text-sm text-haze sm:px-8">
        Uses public data from the GitHub API. Not affiliated with GitHub. A year written in code.
      </footer>
    </div>
  )
}
