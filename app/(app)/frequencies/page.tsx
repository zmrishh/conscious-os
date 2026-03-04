'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { FREQUENCIES, type FrequencyPreset } from '@/lib/data'
import { useAppStore } from '@/store/app'
import { showToast } from '@/components/Toast'

type ColorKey = 'cyan' | 'purple' | 'green' | 'blue' | 'amber'

function getCardClass(col: ColorKey, isPlaying: boolean): string {
  if (!isPlaying) return 'bg-[#0f0f1a] border-white/[0.07] hover:border-white/20'
  const map: Record<ColorKey, string> = {
    cyan:   'border-cyan-500/40 bg-cyan-500/[0.07] ring-1 ring-cyan-500/30',
    purple: 'border-purple-500/40 bg-purple-500/[0.07] ring-1 ring-purple-500/30',
    green:  'border-emerald-500/40 bg-emerald-500/[0.07] ring-1 ring-emerald-500/30',
    blue:   'border-blue-500/40 bg-blue-500/[0.07] ring-1 ring-blue-500/30',
    amber:  'border-amber-500/40 bg-amber-500/[0.07] ring-1 ring-amber-500/30',
  }
  return map[col]
}

function getHzColor(col: ColorKey): string {
  const map: Record<ColorKey, string> = {
    cyan:   'text-cyan-400',
    purple: 'text-purple-400',
    green:  'text-emerald-400',
    blue:   'text-blue-400',
    amber:  'text-amber-400',
  }
  return map[col]
}

export default function FrequenciesPage() {
  const [playing, setPlaying] = useState<string | null>(null)
  const [volume, setVolume] = useState(0.4)
  const [minutes, setMinutes] = useState(0)
  const addFreqMinute = useAppStore(s => s.addFreqMinute)
  const freqMinutesToday = useAppStore(s => s.freqMinutesToday)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const nodesRef = useRef<AudioNode[]>([])
  const masterGainRef = useRef<GainNode | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const animRef = useRef<number | null>(null)
  const phaseRef = useRef(0)

  function getCtx() {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    const ctx = audioCtxRef.current
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }

  function stopAll() {
    nodesRef.current.forEach(n => {
      try { (n as OscillatorNode).stop?.() } catch (_) {}
    })
    nodesRef.current = []
    masterGainRef.current = null
    if (timerRef.current) clearInterval(timerRef.current)
    if (animRef.current) cancelAnimationFrame(animRef.current)
    animRef.current = null
    setPlaying(null)
    clearCanvas()
  }

  function clearCanvas() {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, c.width, c.height)
  }

  function startWave() {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const draw = () => {
      const w = c.clientWidth
      const h = c.clientHeight
      c.width = w; c.height = h
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(16,185,129,0.5)'
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let x = 0; x < w; x++) {
        const y = h / 2 +
          Math.sin((x / w) * Math.PI * 8 + phaseRef.current) * h * 0.25 *
          Math.sin(x / w * Math.PI)
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.stroke()
      phaseRef.current += 0.04
      animRef.current = requestAnimationFrame(draw)
    }
    draw()
  }

  function playFreq(preset: FrequencyPreset) {
    if (playing === preset.id) { stopAll(); return }
    stopAll()

    const ctx = getCtx()
    const master = ctx.createGain()
    master.gain.value = volume
    master.connect(ctx.destination)
    masterGainRef.current = master
    const nodes: AudioNode[] = [master]

    if (preset.type === 'binaural') {
      // True binaural: L=carrier, R=carrier+beatHz
      const carrier = preset.carrierHz ?? 200
      const merger = ctx.createChannelMerger(2)
      const splitter = ctx.createChannelSplitter(2)

      const leftOsc = ctx.createOscillator()
      const rightOsc = ctx.createOscillator()
      leftOsc.type = 'sine'; leftOsc.frequency.value = carrier
      rightOsc.type = 'sine'; rightOsc.frequency.value = carrier + preset.hz

      // Route left to left, right to right
      const lGain = ctx.createGain(); lGain.gain.value = 0.5
      const rGain = ctx.createGain(); rGain.gain.value = 0.5
      leftOsc.connect(lGain); lGain.connect(merger, 0, 0)
      rightOsc.connect(rGain); rGain.connect(merger, 0, 1)
      merger.connect(master)
      leftOsc.start(); rightOsc.start()
      nodes.push(leftOsc, rightOsc, lGain, rGain, merger)

    } else if (preset.type === 'isochronic') {
      // Isochronic: carrier tone pulsed at beat rate
      const carrier = preset.hz < 30 ? 200 : 440
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = preset.type === 'isochronic' && preset.hz < 30 ? carrier : preset.hz
      const modGain = ctx.createGain()
      modGain.gain.value = 0
      osc.connect(modGain); modGain.connect(master)
      const beatRate = preset.hz < 1 ? 1 : preset.hz
      // Script processor to pulse amplitude
      const bufSize = 2048
      const script = ctx.createScriptProcessor(bufSize, 1, 1)
      let t = 0
      script.onaudioprocess = (e) => {
        const out = e.outputBuffer.getChannelData(0)
        const inp = e.inputBuffer.getChannelData(0)
        for (let i = 0; i < bufSize; i++) {
          const phase = (t / ctx.sampleRate) * beatRate * 2 * Math.PI
          const amp = Math.sin(phase) > 0 ? 1 : 0
          out[i] = inp[i] * amp
          t++
        }
      }
      // simpler: use LFO on gain
      const lfo = ctx.createOscillator()
      lfo.frequency.value = beatRate
      const lfoGain = ctx.createGain()
      lfoGain.gain.value = 0.5
      lfo.connect(lfoGain)
      lfoGain.connect(modGain.gain)
      modGain.gain.value = 0.5
      osc.start(); lfo.start()
      nodes.push(osc, modGain, lfo, lfoGain)

    } else {
      // Solfeggio: pure sine at exact Hz + gentle 3rd harmonic
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = preset.hz
      const osc2 = ctx.createOscillator()
      osc2.type = 'sine'
      osc2.frequency.value = preset.hz * 1.5
      const g2 = ctx.createGain(); g2.gain.value = 0.15
      osc.connect(master); osc2.connect(g2); g2.connect(master)
      osc.start(); osc2.start()
      nodes.push(osc, osc2, g2)
    }

    nodesRef.current = nodes
    setPlaying(preset.id)
    startWave()
    showToast(`▶ ${preset.name} — ${preset.hz} Hz`)

    // Track minutes
    timerRef.current = setInterval(() => {
      addFreqMinute()
      setMinutes(m => m + 1)
    }, 60000)
  }

  function handleVolume(v: number) {
    setVolume(v)
    if (masterGainRef.current) masterGainRef.current.gain.value = v
  }

  useEffect(() => () => stopAll(), [])

  const currentPreset = FREQUENCIES.find(f => f.id === playing)

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">🎵 Frequency Generator</h1>
        <p className="text-gray-500 text-sm mt-1">
          Tap to play. Binaural beats require headphones 🎧
        </p>
      </div>

      {/* Waveform — only show when playing */}
      {playing && (
        <div className="bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-3 h-16">
          <canvas ref={canvasRef} className="w-full h-full rounded-lg" />
        </div>
      )}

      {/* Player bar */}
      {playing && currentPreset && (
        <div className="flex items-center gap-4 bg-[#0f0f1a] border border-emerald-500/20 rounded-xl px-4 py-3">
          {/* Vis bars */}
          <div className="flex items-end gap-[3px] h-6">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="vis-bar"
                style={{
                  height: `${12 + i * 3}px`,
                  animationDelay: `${i * 0.12}s`,
                  animationDuration: `${0.6 + i * 0.1}s`,
                }}
              />
            ))}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{currentPreset.name}</p>
            <p className="text-xs text-gray-500">{currentPreset.hz} Hz · {currentPreset.when}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">🔊</span>
            <input
              type="range" min="0" max="1" step="0.05" value={volume}
              onChange={e => handleVolume(parseFloat(e.target.value))}
              className="w-20"
            />
          </div>
          <button
            onClick={stopAll}
            className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-sm hover:bg-white/15 transition-colors"
          >
            ⏹
          </button>
        </div>
      )}

      {/* Frequency grid */}
      <div className="grid grid-cols-2 gap-3">
        {FREQUENCIES.map(f => {
          const isPlaying = playing === f.id
          const col = (f.color as ColorKey) ?? 'green'
          return (
            <button
              key={f.id}
              onClick={() => playFreq(f)}
              className={`
                text-left p-4 rounded-xl border transition-all duration-200
                ${getCardClass(col, isPlaying)}
              `}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`text-2xl font-bold tabular-nums ${getHzColor(col)}`}>
                  {f.hz} <span className="text-sm font-normal">Hz</span>
                </span>
                <span className="text-lg">{isPlaying ? '⏸' : '▶'}</span>
              </div>
              <p className="text-sm font-semibold mb-1">{f.name}</p>
              <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{f.desc}</p>
              <div className="flex items-center gap-2 mt-3">
                <span className={`text-[10px] px-2 py-0.5 rounded-full
                  ${f.type === 'binaural'   ? 'bg-purple-500/15 text-purple-400' :
                    f.type === 'isochronic' ? 'bg-cyan-500/15 text-cyan-400' :
                                              'bg-amber-500/15 text-amber-400'}
                `}>
                  {f.type}
                </span>
                {f.needsHeadphones && (
                  <span className="text-[10px] text-gray-500">🎧 required</span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Binaural note */}
      <div className="bg-purple-500/[0.07] border border-purple-500/20 rounded-xl p-4">
        <p className="text-xs text-gray-400 leading-relaxed">
          <strong className="text-purple-300">🎧 Binaural beats</strong> require headphones — the effect comes from
          two slightly different frequencies in each ear. Isochronic and solfeggio tones work on any speaker.
          Keep volume low-moderate. Allow 10+ min for full entrainment.
        </p>
      </div>

      <div className="text-xs text-gray-600 text-center">
        Today: {freqMinutesToday} min listened
      </div>
    </div>
  )
}
