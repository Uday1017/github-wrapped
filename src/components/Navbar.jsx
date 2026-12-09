import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid grid-cols-3 gap-[2px]" aria-hidden>
        {[0.35, 0.7, 1, 0.7, 1, 0.35, 1, 0.35, 0.7].map((o, i) => (
          <span key={i} className="h-[6px] w-[6px] rounded-[1.5px] bg-violet" style={{ opacity: o }} />
        ))}
      </span>
      <span className="font-display text-[15px] font-bold tracking-tight">
        GitHub <span className="text-violet-soft">Wrapped</span>
      </span>
    </span>
  )
}

export const NAV = [
  { to: '/compare', label: 'Compare' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/explore', label: 'Repo explorer' },
  { to: '/demo', label: 'Demo' },
  { to: '/about', label: 'How it works' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const linkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-2 text-sm transition ${isActive ? 'bg-white/10 text-ink' : 'text-ink/70 hover:bg-white/[0.06] hover:text-ink'}`

  return (
    <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      <Link to="/" aria-label="GitHub Wrapped home">
        <Logo />
      </Link>
      <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} className={linkClass}>
            {n.label}
          </NavLink>
        ))}
      </nav>
      <button
        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] md:hidden"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Main"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="panel absolute inset-x-4 top-[72px] flex flex-col rounded-3xl p-2 md:hidden"
          >
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} className={({ isActive }) => `${linkClass({ isActive })} !py-3 !text-base`}>
                {n.label}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
