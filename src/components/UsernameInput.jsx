import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Sparkles } from 'lucide-react'
import { USERNAME_RE } from '../services/githubApi.js'

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR - 2008 + 1 }, (_, i) => CURRENT_YEAR - i)

export default function UsernameInput({ autoFocus = false }) {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [year, setYear] = useState(CURRENT_YEAR)
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    const username = value.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?github\.com\//i, '').split('/')[0]
    if (!username) return setError('Enter a GitHub username to continue.')
    if (!USERNAME_RE.test(username)) return setError('Usernames use letters, numbers and single hyphens, up to 39 characters.')
    setError('')
    navigate(`/u/${username}${year !== CURRENT_YEAR ? `?year=${year}` : ''}`)
  }

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div className="panel flex flex-col gap-2 rounded-[28px] p-2 shadow-[0_30px_80px_-30px_rgba(157,77,255,0.55)] sm:flex-row sm:items-center sm:rounded-full">
        <label className="flex min-w-0 flex-1 items-center rounded-full px-4 py-2.5 sm:py-1.5">
          <span className="sr-only">GitHub username</span>
          <span className="select-none font-mono text-[15px] text-haze" aria-hidden>
            github.com/
          </span>
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError('')
            }}
            autoFocus={autoFocus}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="url"
            placeholder="your-username"
            aria-invalid={!!error}
            aria-describedby={error ? 'username-error' : undefined}
            className="min-w-0 flex-1 bg-transparent font-mono text-[15px] text-ink placeholder:text-white/25 focus:outline-none"
          />
        </label>
        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Year</span>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="appearance-none rounded-full border border-white/10 bg-white/[0.04] py-3 pl-4 pr-9 font-mono text-[15px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-soft"
            >
              {YEARS.map((y) => (
                <option key={y} value={y} className="bg-coal">
                  {y}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-haze" aria-hidden />
          </label>
          <button type="submit" className="btn-primary flex-1 whitespace-nowrap sm:flex-none">
            <Sparkles className="h-4 w-4" aria-hidden />
            Generate my Wrapped
          </button>
        </div>
      </div>
      {error && (
        <p id="username-error" role="alert" className="mt-3 px-4 text-sm text-blush">
          {error}
        </p>
      )}
    </form>
  )
}
