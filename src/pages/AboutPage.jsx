import { Link } from 'react-router-dom'
import { ChevronDown, ShieldCheck, Gauge, Database, Sparkles } from 'lucide-react'
import PageShell from '../components/PageShell.jsx'
import Reveal from '../components/Reveal.jsx'

const STEPS = [
  ['You enter a username', 'No sign-in, no password. Only public information is ever requested.'],
  ['Your browser asks GitHub', 'Requests go straight from your device to GitHub’s public API. There is no server in between.'],
  ['The numbers get crunched', 'Languages, streaks, stars, personality and roasts are all calculated on your device.'],
  ['You get your story', 'Thirteen screens and a poster-sized card you can download and share.'],
]

const SOURCES = [
  ['Profile, repositories, stars, forks, languages', 'GitHub REST API'],
  ['Pull requests and issues for the year', 'GitHub Search API'],
  ['Coding rhythm (hours of the day)', 'Your last 90 days of public GitHub events'],
  ['Contribution calendar, streaks, yearly total', 'Free open-source github-contributions-api'],
]

const FAQ = [
  [
    'Why don’t my numbers match my GitHub profile exactly?',
    'Your profile can include private contributions if you’ve turned that on. This site only sees public activity, so private work isn’t counted.',
  ],
  [
    'Why does it say a metric is unavailable?',
    'If GitHub or the calendar service doesn’t return a figure, we show “unavailable” instead of guessing. We never display made-up numbers as real data.',
  ],
  [
    'I got a “GitHub needs a short break” message.',
    'GitHub lets each network make 60 free requests per hour without signing in. One Wrapped uses about 6. Wait for the reset time shown, or open profiles you’ve already viewed: they load from your browser’s cache.',
  ],
  ['How is my personality chosen?', 'Simple rules look at your hours, weekends, streaks, languages, repos and pull requests. The strongest signal wins. It’s meant to be fun, not scientific.'],
  ['Do you store my data?', 'No. Nothing is sent to any server of ours. Recent searches and a one-hour cache are saved only in your own browser, and you can clear them anytime by clearing site data.'],
  ['Is it really free?', 'Yes. No accounts, no ads, no paid APIs.'],
]

export default function AboutPage() {
  return (
    <PageShell
      title="How GitHub Wrapped works"
      intro="A year-in-review built entirely in your browser from public GitHub data. Here’s what happens when you press Generate."
      aurora={['#9D4DFF', '#2E7BFF', '#5EE6C9']}
    >
      <Reveal delay={0.15}>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="bg-void/80 p-6 backdrop-blur">
              <span className="font-mono text-sm text-violet-soft">Step {i + 1}</span>
              <h2 className="mt-3 font-display text-lg font-semibold tracking-tight">{t}</h2>
              <p className="mt-1.5 text-[15px] text-haze">{d}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          [ShieldCheck, 'Private by design', 'No login, no tracking, no backend. Your browser talks to GitHub directly.'],
          [Gauge, 'Fast and cached', 'Profiles you’ve opened are cached in your browser for an hour.'],
          [Sparkles, 'Honest numbers', 'Lifetime and yearly stats are labelled separately, and missing data is shown as missing.'],
        ].map(([Icon, t, d]) => (
          <Reveal key={t} delay={0.25} className="panel rounded-2xl p-5">
            <Icon className="h-5 w-5 text-violet-soft" aria-hidden />
            <h2 className="mt-3 font-display text-base font-semibold">{t}</h2>
            <p className="mt-1 text-[15px] text-haze">{d}</p>
          </Reveal>
        ))}
      </div>

      <section className="mt-16" aria-labelledby="sources">
        <h2 id="sources" className="flex items-center gap-2 font-display text-2xl font-bold">
          <Database className="h-5 w-5 text-violet-soft" aria-hidden /> Where the data comes from
        </h2>
        <div className="panel mt-5 overflow-hidden rounded-2xl">
          <table className="w-full text-left text-[15px]">
            <thead className="bg-white/[0.04] text-sm text-haze">
              <tr>
                <th className="px-4 py-3 font-medium">What you see</th>
                <th className="px-4 py-3 font-medium">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {SOURCES.map(([a, b]) => (
                <tr key={a}>
                  <td className="px-4 py-3">{a}</td>
                  <td className="px-4 py-3 text-ink/70">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-2xl font-bold">Questions</h2>
        <div className="mt-5 space-y-2.5">
          {FAQ.map(([q, a]) => (
            <details key={q} className="panel group rounded-2xl p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {q}
                <ChevronDown className="h-4 w-4 shrink-0 text-haze transition group-open:rotate-180" aria-hidden />
              </summary>
              <p className="mt-3 text-[15px] text-ink/70">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-16 text-center">
        <Link to="/" className="btn-primary">
          <Sparkles className="h-4 w-4" aria-hidden /> Generate my Wrapped
        </Link>
      </div>
    </PageShell>
  )
}
