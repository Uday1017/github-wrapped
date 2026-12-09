import Navbar from './Navbar.jsx'
import Aurora from './Aurora.jsx'
import Reveal from './Reveal.jsx'

export default function PageShell({ title, intro, aurora, children, wide = false }) {
  return (
    <div className="grain relative min-h-[100dvh] overflow-x-hidden">
      <Aurora colors={aurora} intensity={0.75} />
      <Navbar />
      <main className={`relative z-10 mx-auto px-5 pb-20 pt-4 sm:px-8 sm:pt-10 ${wide ? 'max-w-6xl' : 'max-w-5xl'}`}>
        {title && (
          <Reveal>
            <h1 className="display text-[clamp(2.4rem,7vw,4.8rem)]">{title}</h1>
          </Reveal>
        )}
        {intro && (
          <Reveal delay={0.08}>
            <p className="mt-4 max-w-2xl text-[17px] text-ink/70">{intro}</p>
          </Reveal>
        )}
        {children}
      </main>
      <footer className="relative z-10 mx-auto max-w-6xl px-5 pb-10 text-center text-sm text-haze sm:px-8">
        Uses public data from the GitHub API. Not affiliated with GitHub. A year written in code.
      </footer>
    </div>
  )
}
