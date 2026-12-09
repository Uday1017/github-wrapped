// Sound effects synthesised live with the Web Audio API.
// No audio files, no licences, no downloads: every sound is generated in the browser.
import { getPref, setPref } from '../services/githubApi.js'

let ctx = null
let master = null
let noiseBuffer = null
let enabled = getPref('sound', true)
const listeners = new Set()

function getCtx() {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) {
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.55
    // Gentle compressor so stacked sounds never clip.
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 4
    master.connect(comp).connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

// Browsers only allow audio after a tap, click or key press. Unlock on the first one.
export function installAudioUnlock() {
  const unlock = () => {
    getCtx()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    window.removeEventListener('touchend', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
  window.addEventListener('touchend', unlock)
}

export function isSoundOn() {
  return enabled
}

export function setSoundOn(on) {
  enabled = on
  setPref('sound', on)
  if (on) getCtx()
  listeners.forEach((fn) => fn(on))
}

export function subscribeSound(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function ready() {
  if (!enabled) return null
  const c = getCtx()
  if (!c || c.state === 'closed') return null
  return c
}

function noise(c) {
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const src = c.createBufferSource()
  src.buffer = noiseBuffer
  return src
}

function tone(c, { freq, type = 'sine', start, dur, peak = 0.3, attack = 0.005, out = master, detune = 0 }) {
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  osc.detune.value = detune
  g.gain.setValueAtTime(0, start)
  g.gain.linearRampToValueAtTime(peak, start + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(g).connect(out)
  osc.start(start)
  osc.stop(start + dur + 0.05)
}

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12) // MIDI note -> Hz

/** Soft whoosh when moving between screens. direction: 1 = forward, -1 = back */
export function whoosh(direction = 1) {
  const c = ready()
  if (!c) return
  const t = c.currentTime
  const src = noise(c)
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.2
  const [from, to] = direction >= 0 ? [400, 2600] : [2600, 400]
  filter.frequency.setValueAtTime(from, t)
  filter.frequency.exponentialRampToValueAtTime(to, t + 0.32)
  const g = c.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.22, t + 0.09)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38)
  src.connect(filter).connect(g).connect(master)
  src.start(t, Math.random())
  src.stop(t + 0.42)
}

/**
 * Sparkle chime: one bright note per badge, timed to the badges popping in.
 * count = number of notes, gap = seconds between them, delay = when to start.
 */
export function sparkle(count = 6, { delay = 0, gap = 0.05 } = {}) {
  const c = ready()
  if (!c) return
  const t0 = c.currentTime + delay
  const scale = [84, 86, 88, 91, 93, 96, 98, 100, 103, 105] // C major pentatonic, high
  const n = Math.max(3, Math.min(count, 16))
  for (let i = 0; i < n; i++) {
    const note = scale[i % scale.length] + (i >= scale.length ? 12 : 0)
    const start = t0 + i * gap
    tone(c, { freq: NOTE(note), type: 'sine', start, dur: 0.9, peak: 0.12 })
    tone(c, { freq: NOTE(note) * 2.01, type: 'sine', start, dur: 0.35, peak: 0.035 }) // glassy overtone
  }
  // A final shimmer on top
  const end = t0 + n * gap
  tone(c, { freq: NOTE(108), type: 'triangle', start: end, dur: 1.4, peak: 0.05 })
}

/** Drum roll that builds up, ending in a crash. Returns its length in seconds. */
export function drumroll(length = 1.3) {
  const c = ready()
  if (!c) return length
  const t0 = c.currentTime + 0.05
  let t = t0
  let gap = 0.075
  while (t < t0 + length) {
    const progress = (t - t0) / length
    const src = noise(c)
    const hp = c.createBiquadFilter()
    hp.type = 'bandpass'
    hp.frequency.value = 1800 + progress * 1400
    hp.Q.value = 0.8
    const g = c.createGain()
    const peak = 0.06 + progress * 0.22
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(peak, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
    src.connect(hp).connect(g).connect(master)
    src.start(t, Math.random())
    src.stop(t + 0.08)
    t += gap
    gap = Math.max(0.028, gap * 0.955) // rolls get faster
  }
  // Crash + low boom on the reveal
  const crash = noise(c)
  const hp = c.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 3500
  const cg = c.createGain()
  const end = t0 + length
  cg.gain.setValueAtTime(0.35, end)
  cg.gain.exponentialRampToValueAtTime(0.0001, end + 1.3)
  crash.connect(hp).connect(cg).connect(master)
  crash.start(end, Math.random())
  crash.stop(end + 1.4)
  const boom = c.createOscillator()
  const bg = c.createGain()
  boom.frequency.setValueAtTime(140, end)
  boom.frequency.exponentialRampToValueAtTime(45, end + 0.35)
  bg.gain.setValueAtTime(0.5, end)
  bg.gain.exponentialRampToValueAtTime(0.0001, end + 0.5)
  boom.connect(bg).connect(master)
  boom.start(end)
  boom.stop(end + 0.55)
  return length
}

/** Triumphant "ta-da" for the final card. */
export function tada(delay = 0) {
  const c = ready()
  if (!c) return
  const t0 = c.currentTime + delay
  const brass = c.createBiquadFilter()
  brass.type = 'lowpass'
  brass.frequency.setValueAtTime(900, t0)
  brass.frequency.linearRampToValueAtTime(3200, t0 + 0.35)
  brass.Q.value = 1
  brass.connect(master)
  // "ta": short pickup note
  for (const d of [-6, 6]) tone(c, { freq: NOTE(67), type: 'sawtooth', start: t0, dur: 0.16, peak: 0.07, attack: 0.01, out: brass, detune: d })
  // "da": big major chord
  const chord = [60, 64, 67, 72, 76]
  const t1 = t0 + 0.17
  for (const n of chord) {
    for (const d of [-7, 7]) tone(c, { freq: NOTE(n), type: 'sawtooth', start: t1, dur: 1.6, peak: 0.055, attack: 0.02, out: brass, detune: d })
  }
  tone(c, { freq: NOTE(48), type: 'triangle', start: t1, dur: 1.4, peak: 0.18 }) // bass
  // sparkle on top
  ;[84, 88, 91, 96].forEach((n, i) => tone(c, { freq: NOTE(n), start: t1 + 0.08 + i * 0.06, dur: 0.8, peak: 0.06 }))
}
