import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, X, RotateCw, Home, Check } from 'lucide-react'
import { useGithubProfile } from '../hooks/useGithubProfile.js'
import Aurora from '../components/Aurora.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import PixelYear from '../components/PixelYear.jsx'
import { Logo } from '../components/Navbar.jsx'
import SoundToggle from '../components/SoundToggle.jsx'
import { whoosh } from '../utils/sound.js'
import DeveloperIdentity from '../sections/DeveloperIdentity.jsx'
import YearInNumbers from '../sections/YearInNumbers.jsx'
import CodingDNA from '../sections/CodingDNA.jsx'
import CodingPersonality from '../sections/CodingPersonality.jsx'
import BestProjects from '../sections/BestProjects.jsx'
import ContributionJourney from '../sections/ContributionJourney.jsx'
import FinalSummary from '../sections/FinalSummary.jsx'
import Opener from '../sections/Opener.jsx'
import CodingRhythm from '../sections/CodingRhythm.jsx'
import CodingTimeline from '../sections/CodingTimeline.jsx'
import RoastScreen from '../sections/RoastScreen.jsx'
import Achievements from '../sections/Achievements.jsx'
import FunFacts from '../sections/FunFacts.jsx'

const CURRENT_YEAR = new Date().getFullYear()

const SCREENS = [
  { id: 'opener', label: 'Your year is ready', Component: Opener, aurora: ['#9D4DFF', '#2E7BFF', '#FF7AC6'] },
  { id: 'identity', label: 'Developer identity', Component: DeveloperIdentity, aurora: ['#9D4DFF', '#2E7BFF', '#FF7AC6'] },
  { id: 'numbers', label: 'Year in numbers', Component: YearInNumbers, aurora: ['#2E7BFF', '#9D4DFF', '#5EE6C9'] },
  { id: 'journey', label: 'Contribution journey', Component: ContributionJourney, aurora: ['#9D4DFF', '#3b1f6e', '#2E7BFF'] },
  { id: 'rhythm', label: 'Coding rhythm', Component: CodingRhythm, aurora: ['#3b1f6e', '#2E7BFF', '#9D4DFF'] },
  { id: 'dna', label: 'Coding DNA', Component: CodingDNA, aurora: ['#FF7AC6', '#9D4DFF', '#2E7BFF'] },
  { id: 'timeline', label: 'Coding timeline', Component: CodingTimeline, aurora: ['#2E7BFF', '#5EE6C9', '#9D4DFF'] },
  { id: 'projects', label: 'Best projects', Component: BestProjects, aurora: ['#2E7BFF', '#5EE6C9', '#9D4DFF'] },
  { id: 'facts', label: 'Fun facts', Component: FunFacts, aurora: ['#5EE6C9', '#2E7BFF', '#FF7AC6'] },
  { id: 'achievements', label: 'Achievements', Component: Achievements, aurora: ['#FFB347', '#9D4DFF', '#2E7BFF'] },
  { id: 'personality', label: 'Coding personality', Component: CodingPersonality, aurora: null },
  { id: 'roast', label: 'Roast and redemption', Component: RoastScreen, aurora: ['#FF7AC6', '#FF8A4C', '#9D4DFF'] },
  { id: 'card', label: 'Your card', Component: FinalSummary, aurora: ['#FF7AC6', '#9D4DFF', '#2E7BFF'] },
]

const LOADING_LINES = [
  'Fetching your public profile',
  'Cloning your repositories',
  'Reading languages, stars and pull requests',
  'Mapping every day of your year',
  'Compiling your Wrapped',
]

function Loading({ step, username, year }) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-6">
      <motion.div animate={{ opacity: [0.55, 1, 0.55] }} transition={{ duration: 2.4, repeat: Infinity }}>
        <PixelYear value={year} cell={10} gap={3} animate />
      </motion.div>
      <p className="mt-10 font-mono text-sm text-haze">
        $ wrapped <span className="text-ink">{username}</span> --year {year}
      </p>
      <ul className="mt-5 w-full max-w-sm space-y-2.5 font-mono text-[13px]" aria-live="polite">
        {LOADING_LINES.map((line, i) => {
          const done = i < step
          const active = i === step
          if (i > step) return null
          return (
            <motion.li key={line} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
              <span className={`flex h-4 w-4 items-center justify-center rounded-[4px] ${done ? 'bg-violet' : 'bg-white/10'}`}>
                {done ? <Check className="h-3 w-3" /> : active && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-soft" />}
              </span>
              <span className={done ? 'text-ink/70' : 'text-ink'}>{line}</span>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}

function ErrorState({ error, onRetry }) {
  const copy = {
    'not-found': {
      title: 'We couldn’t find that profile',
      body: 'Check the spelling of the username. Only public GitHub profiles can be wrapped.',
    },
    'rate-limit': {
      title: 'GitHub needs a short break',
      body: `GitHub allows 60 free requests per hour from each network, and that limit has been reached.${
        error.resetAt ? ` It resets at ${error.resetAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : ''
      } Profiles you've already opened still load from your browser's cache, and the demo always works.`,
    },
    invalid: { title: 'That username isn’t valid', body: 'GitHub usernames use letters, numbers and single hyphens.' },
    network: { title: 'Couldn’t reach GitHub', body: error.message },
  }[error.kind] || { title: 'Something went wrong', body: error.message }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
      <div className="grid grid-cols-7 gap-1.5 opacity-60" aria-hidden>
        {Array.from({ length: 21 }).map((_, i) => (
          <span key={i} className="h-4 w-4 rounded-[4px] bg-white/[0.06]" />
        ))}
      </div>
      <h1 className="display mt-10 max-w-xl text-[clamp(1.8rem,5vw,3rem)]">{copy.title}</h1>
      <p className="mt-4 max-w-md text-haze">{copy.body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <Home className="h-4 w-4" aria-hidden /> Try another username
        </Link>
        {error.kind !== 'not-found' && error.kind !== 'invalid' && (
          <button onClick={onRetry} className="btn-ghost">
            <RotateCw className="h-4 w-4" aria-hidden /> Retry
          </button>
        )}
        <Link to="/demo" className="btn-ghost">
          Open the demo
        </Link>
      </div>
    </div>
  )
}

export default function WrappedPage({ demo = false }) {
  const { username } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const year = Math.min(CURRENT_YEAR, Math.max(2008, Number(params.get('year')) || CURRENT_YEAR))
  const { status, step, data, error, retry } = useGithubProfile(demo ? 'nova-demo' : username, year, { demo })

  const [[index, dir], setPage] = useState([0, 1])
  const go = useCallback((next) => {
    setPage(([cur]) => {
      const clamped = Math.max(0, Math.min(SCREENS.length - 1, next))
      return [clamped, clamped >= cur ? 1 : -1]
    })
  }, [])
  const next = useCallback(() => setPage(([cur]) => [Math.min(SCREENS.length - 1, cur + 1), 1]), [])
  const prev = useCallback(() => setPage(([cur]) => [Math.max(0, cur - 1), -1]), [])

  useEffect(() => setPage([0, 1]), [username, year, demo])

  // Whoosh on every screen change (not on first load).
  const lastIndex = useRef(index)
  useEffect(() => {
    if (lastIndex.current !== index) whoosh(dir)
    lastIndex.current = index
  }, [index, dir])

  useEffect(() => {
    if (status !== 'ready') return
    const onKey = (e) => {
      if (e.target.closest('input, select, textarea')) return
      if (e.key === 'ArrowRight' || (e.key === ' ' && !e.target.closest('button, a'))) {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'Escape') navigate('/')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [status, next, prev, navigate])

  // Swipe gestures (ignored inside elements that scroll sideways, like the heatmap)
  const touch = useRef(null)
  const onTouchStart = (e) => {
    if (e.target.closest('[data-noswipe]')) return (touch.current = null)
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() }
  }
  const onTouchEnd = (e) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - touch.current.t < 700) {
      dx < 0 ? next() : prev()
    }
    touch.current = null
  }

  const screen = SCREENS[index]
  const aurora = screen.aurora || data?.personality?.gradient?.concat('#9D4DFF') || SCREENS[0].aurora

  if (status === 'loading') {
    return (
      <div className="grain">
        <Aurora intensity={0.6} />
        <Loading step={step} username={demo ? 'nova-demo' : username} year={year} />
      </div>
    )
  }
  if (status === 'error') {
    return (
      <div className="grain">
        <Aurora intensity={0.5} colors={['#3b1f6e', '#1b2f66', '#5a1f4a']} />
        <ErrorState error={error} onRetry={retry} />
      </div>
    )
  }

  const { Component } = screen
  const variants = {
    enter: (d) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * 60, filter: 'blur(6px)' }),
    center: { opacity: 1, x: 0, filter: 'blur(0px)' },
    exit: (d) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * -60, filter: 'blur(6px)' }),
  }

  const years = Array.from({ length: CURRENT_YEAR - Math.max(2008, data.profile.createdAt.getFullYear()) + 1 }, (_, i) => CURRENT_YEAR - i)

  return (
    <div className="grain relative flex h-[100dvh] flex-col overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <Aurora colors={aurora} />

      <header className="relative z-20 mx-auto w-full max-w-6xl px-4 pt-[max(env(safe-area-inset-top),12px)] sm:px-8 sm:pt-5">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="Back to start" className="hidden sm:block">
            <Logo />
          </Link>
          <div className="flex items-center gap-2 font-mono text-[13px] text-haze sm:hidden">
            <span className="text-ink">{data.profile.login}</span>
          </div>
          <div className="flex items-center gap-2">
            {data.isDemo && <span className="chip !py-0.5 text-xs">Demo data</span>}
            <label className="relative">
              <span className="sr-only">Change year</span>
              <select
                value={year}
                onChange={(e) => {
                  const y = Number(e.target.value)
                  setParams(y === CURRENT_YEAR ? {} : { year: String(y) })
                }}
                className="appearance-none rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 font-mono text-[13px] text-ink focus:outline-none"
              >
                {years.map((y) => (
                  <option key={y} value={y} className="bg-coal">
                    {y}
                  </option>
                ))}
              </select>
            </label>
            <SoundToggle />
            <Link to="/" aria-label="Close Wrapped" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-ink hover:bg-white/10">
              <X className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar total={SCREENS.length} index={index} onJump={go} labels={SCREENS.map((s) => s.label)} />
        </div>
      </header>

      <main className="relative z-10 min-h-0 flex-1">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.section
            key={screen.id}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.16, 1, 0.3, 1] }}
            aria-label={screen.label}
            className="screen-scroll absolute inset-0"
          >
            <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col justify-center px-5 py-6 sm:px-8 sm:py-10">
              <Component data={data} onRestart={() => navigate('/')} goTo={go} />
            </div>
          </motion.section>
        </AnimatePresence>
      </main>

      <footer className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-3 sm:px-8 sm:pb-6">
        <button onClick={prev} disabled={index === 0} className="btn-ghost !px-4 disabled:pointer-events-none disabled:opacity-30" aria-label="Previous screen">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Previous</span>
        </button>
        <p className="text-center text-sm text-haze">
          <span className="font-mono text-ink">{index + 1}</span>/{SCREENS.length}
          <span className="hidden sm:inline"> · {screen.label}</span>
        </p>
        {index < SCREENS.length - 1 ? (
          <button onClick={next} className="btn-primary !px-5 !py-3" aria-label="Next screen">
            <span className="hidden sm:inline">Next</span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        ) : (
          <button onClick={() => go(0)} className="btn-ghost !px-4" aria-label="Watch again from the start">
            <RotateCw className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Replay</span>
          </button>
        )}
      </footer>
    </div>
  )
}
