import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'

// 5x7 bitmap digits, drawn as contribution-graph cells.
const GLYPHS = {
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
}

const LEVELS = ['rgba(255,255,255,0.045)', '#3b1f6e', '#6a2fd0', '#9d4dff', '#d9b8ff']

function rand(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

/**
 * Renders a year (or any digits) as a grid of heatmap cells.
 * `cell` is the cell size in px, `gap` the spacing.
 */
export default function PixelYear({ value = '2026', cell = 14, gap = 3, animate = true, dim = false, className = '' }) {
  const reduce = useReducedMotion()
  const digits = String(value).split('')
  const cols = digits.length * 6 - 1
  const rows = 7

  const cells = useMemo(() => {
    const out = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const di = Math.floor(c / 6)
        const dc = c % 6
        const on = dc < 5 && GLYPHS[digits[di]]?.[r]?.[dc] === '1'
        const n = rand(r * 97 + c * 13 + 1)
        const level = on ? (n > 0.82 ? 4 : n > 0.3 ? 3 : 2) : n > 0.93 ? 1 : 0
        out.push({ r, c, level, on })
      }
    }
    return out
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      role="img"
      aria-label={String(value)}
      className={className}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, ${cell}px)`,
        gridAutoRows: `${cell}px`,
        gap,
      }}
    >
      {cells.map(({ r, c, level, on }) => (
        <motion.span
          key={`${r}-${c}`}
          initial={animate && !reduce ? { opacity: 0, scale: 0.4 } : false}
          animate={{ opacity: dim && !on ? 0.5 : 1, scale: 1 }}
          transition={{ delay: animate ? c * 0.025 + r * 0.012 : 0, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          style={{
            borderRadius: Math.max(2, cell * 0.22),
            background: LEVELS[level],
            boxShadow: on && level >= 3 ? `0 0 ${cell * 0.9}px rgba(157,77,255,${level === 4 ? 0.55 : 0.28})` : 'none',
          }}
        />
      ))}
    </div>
  )
}
