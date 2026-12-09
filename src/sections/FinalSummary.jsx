import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPng } from 'html-to-image'
import { Link } from 'react-router-dom'
import { Download, Linkedin, Link2, Check, RotateCcw, Share2, Loader2, Swords, FolderSearch } from 'lucide-react'
import ShareCard, { CARD_H, CARD_W, THEMES } from '../components/ShareCard.jsx'
import { getPref, setPref } from '../services/githubApi.js'
import { tada } from '../utils/sound.js'
import { useViewport } from '../hooks/useViewport.js'

function XLogo(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export default function FinalSummary({ data, onRestart }) {
  const reduce = useReducedMotion()
  const cardRef = useRef(null)
  const { w, h } = useViewport()
  const [theme, setTheme] = useState(() => getPref('cardTheme', 'nebula'))
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [note, setNote] = useState('')
  const [noAvatar, setNoAvatar] = useState(false)

  useEffect(() => setPref('cardTheme', theme), [theme])
  useEffect(() => {
    const t = setTimeout(() => tada(), 150)
    return () => clearTimeout(t)
  }, [])

  // Scale the fixed-size card to fit the screen; export always uses full size.
  const maxW = Math.min(w - 40, 440)
  const maxH = w < 1024 ? h * 0.62 : h * 0.68
  const scale = Math.min(maxW / CARD_W, maxH / CARD_H, 1.15)

  const shareUrl = data.isDemo ? `${window.location.origin}/demo` : `${window.location.origin}/u/${data.profile.login}${data.year !== new Date().getFullYear() ? `?year=${data.year}` : ''}`
  const shareText = data.isDemo
    ? `I just tried GitHub Wrapped, a year-in-review for developers.`
    : `My ${data.year} GitHub Wrapped: I'm ${data.personality.title}${data.yearly.contributions != null ? ` with ${data.yearly.contributions.toLocaleString()} contributions` : ''}${data.languages.list[0] ? `, mostly in ${data.languages.list[0].name}` : ''}. What's yours?`

  async function renderPng() {
    const opts = { pixelRatio: 1080 / CARD_W, cacheBust: true, backgroundColor: '#05030A', style: { borderRadius: '0' } }
    try {
      return await toPng(cardRef.current, opts)
    } catch (e) {
      // Usually the avatar couldn't be read cross-origin: retry without it.
      console.warn('Retrying export without avatar image', e)
      setNoAvatar(true)
      await new Promise((r) => setTimeout(r, 60))
      return toPng(cardRef.current, opts)
    }
  }

  async function download() {
    setBusy(true)
    setNote('')
    try {
      const url = await renderPng()
      const a = document.createElement('a')
      a.href = url
      a.download = `github-wrapped-${data.profile.login}-${data.year}.png`
      a.click()
      setNote('Card saved. Attach it to your post for the best results.')
    } catch (e) {
      console.error(e)
      setNote('The image couldn’t be created in this browser. Try Chrome, Edge or Safari, or take a screenshot.')
    } finally {
      setBusy(false)
    }
  }

  const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share && !!navigator.canShare
  async function nativeShare() {
    setBusy(true)
    try {
      const url = await renderPng()
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], `github-wrapped-${data.profile.login}.png`, { type: 'image/png' })
      if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: `${shareText} ${shareUrl}` })
      else await navigator.share({ text: shareText, url: shareUrl })
    } catch {
      /* user closed the share sheet */
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      const t = document.createElement('textarea')
      t.value = shareUrl
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      t.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const x = `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[auto,minmax(0,1fr)] lg:gap-16">
      <div className="flex justify-center">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40, rotate: -3, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 90, damping: 15 }}
          style={{ width: CARD_W * scale, height: CARD_H * scale }}
          className="relative"
        >
          <div className="absolute inset-4 rounded-[32px] blur-3xl" style={{ background: THEMES[theme].glowA, opacity: 0.45 }} aria-hidden />
          <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }} className="relative shadow-2xl">
            <ShareCard ref={cardRef} data={data} theme={theme} hideAvatarImage={noAvatar} />
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="text-center lg:text-left"
      >
        <h2 className="display text-[clamp(2.2rem,6vw,4.4rem)]">That’s a wrap{data.profile.name ? `, ${data.profile.name.split(' ')[0]}` : ''}.</h2>
        <p className="mx-auto mt-4 max-w-md text-[17px] text-ink/75 lg:mx-0">
          Your year, on one card. Download it, post it, and see what your friends got.
        </p>

        <fieldset className="mt-6">
          <legend className="mb-2 text-sm text-haze lg:text-left">Card style</legend>
          <div className="flex justify-center gap-2 lg:justify-start">
            {Object.entries(THEMES).map(([key, t]) => (
              <button
                key={key}
                onClick={() => setTheme(key)}
                aria-pressed={theme === key}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                  theme === key ? 'border-white/50 bg-white/10' : 'border-white/10 hover:border-white/25'
                }`}
              >
                <span className="h-4 w-4 rounded-full" style={{ background: `linear-gradient(135deg, ${t.glowA}, ${t.glowB})` }} />
                {t.name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mx-auto mt-7 grid max-w-md gap-3 sm:grid-cols-2 lg:mx-0">
          <button onClick={download} disabled={busy} className="btn-primary sm:col-span-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
            Download as PNG
          </button>
          {canNativeShare && (
            <button onClick={nativeShare} disabled={busy} className="btn-ghost sm:col-span-2 lg:hidden">
              <Share2 className="h-4 w-4" aria-hidden /> Share image (Instagram & more)
            </button>
          )}
          <a href={li} target="_blank" rel="noreferrer" className="btn-ghost">
            <Linkedin className="h-4 w-4" aria-hidden /> Share on LinkedIn
          </a>
          <a href={x} target="_blank" rel="noreferrer" className="btn-ghost">
            <XLogo className="h-3.5 w-3.5" /> Share on X
          </a>
          <button onClick={copy} className="btn-ghost">
            {copied ? <Check className="h-4 w-4 text-emerald-300" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
            {copied ? 'Link copied' : 'Copy link'}
          </button>
          <button onClick={onRestart} className="btn-ghost">
            <RotateCcw className="h-4 w-4" aria-hidden /> Generate another
          </button>
        </div>
        <p className="mt-4 min-h-[1.25rem] text-sm text-haze" role="status">
          {note}
        </p>
        {!data.isDemo && (
          <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm lg:justify-start">
            <Link to={`/compare?a=${data.profile.login}`} className="flex items-center gap-1.5 text-ink/75 underline decoration-white/20 underline-offset-4 hover:text-ink">
              <Swords className="h-4 w-4" aria-hidden /> Compare with a friend
            </Link>
            <Link to={`/explore/${data.profile.login}`} className="flex items-center gap-1.5 text-ink/75 underline decoration-white/20 underline-offset-4 hover:text-ink">
              <FolderSearch className="h-4 w-4" aria-hidden /> Explore all your repos
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  )
}
