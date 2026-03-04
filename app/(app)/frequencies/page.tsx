'use client'

import { useEffect, useRef, useState } from 'react'
import { FREQUENCIES, type FrequencyPreset } from '@/lib/data'
import { useAppStore } from '@/store/app'
import { showToast } from '@/components/Toast'

const TYPE_STYLE: Record<string, React.CSSProperties> = {
  binaural:   { background: 'rgba(168,85,247,0.15)', color: '#a855f7' },
  isochronic: { background: 'rgba(6,182,212,0.15)',  color: '#06b6d4' },
  solfeggio:  { background: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
}

const HZ_COLORS: Record<string, string> = {
  cyan: '#06b6d4', purple: '#a855f7', green: '#10b981', blue: '#3b82f6', amber: '#f59e0b',
}

export default function FrequenciesPage() {
  const [playing, setPlaying] = useState<string | null>(null)
  const [volume, setVolume] = useState(0.4)
  const addFreqMinute = useAppStore(s => s.addFreqMinute)
  const freqMinutesToday = useAppStore(s => s.freqMinutesToday)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const nodesRef    = useRef<AudioNode[]>([])
  const masterRef   = useRef<GainNode | null>(null)
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null)
  const canvasRef   = useRef<HTMLCanvasElement | null>(null)
  const animRef     = useRef<number | null>(null)
  const phaseRef    = useRef(0)

  function ctx() {
    if (!audioCtxRef.current)
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    const c = audioCtxRef.current
    if (c.state === 'suspended') c.resume()
    return c
  }

  function stopAll() {
    nodesRef.current.forEach(n => { try { (n as OscillatorNode).stop?.() } catch (_) {} })
    nodesRef.current = []; masterRef.current = null
    if (timerRef.current) clearInterval(timerRef.current)
    if (animRef.current)  cancelAnimationFrame(animRef.current)
    animRef.current = null
    setPlaying(null)
  }

  function startWave() {
    const c = canvasRef.current; if (!c) return
    const cx = c.getContext('2d'); if (!cx) return
    const draw = () => {
      const w = c.clientWidth, h = c.clientHeight
      c.width = w * window.devicePixelRatio; c.height = h * window.devicePixelRatio
      cx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0)
      cx.clearRect(0, 0, w, h)
      cx.strokeStyle = 'rgba(16,185,129,0.55)'; cx.lineWidth = 2; cx.beginPath()
      for (let x = 0; x < w; x++) {
        const y = h / 2 + Math.sin((x / w) * Math.PI * 8 + phaseRef.current) * h * 0.28 * Math.sin(x / w * Math.PI)
        x === 0 ? cx.moveTo(x, y) : cx.lineTo(x, y)
      }
      cx.stroke(); phaseRef.current += 0.04
      animRef.current = requestAnimationFrame(draw)
    }
    draw()
  }

  function play(preset: FrequencyPreset) {
    if (playing === preset.id) { stopAll(); return }
    stopAll()
    const ac = ctx()
    const master = ac.createGain(); master.gain.value = volume
    master.connect(ac.destination); masterRef.current = master
    const nodes: AudioNode[] = [master]

    if (preset.type === 'binaural') {
      const carrier = preset.carrierHz ?? 200
      const merger = ac.createChannelMerger(2)
      const L = ac.createOscillator(); L.type = 'sine'; L.frequency.value = carrier
      const R = ac.createOscillator(); R.type = 'sine'; R.frequency.value = carrier + preset.hz
      const lg = ac.createGain(); lg.gain.value = 0.5
      const rg = ac.createGain(); rg.gain.value = 0.5
      L.connect(lg); lg.connect(merger, 0, 0)
      R.connect(rg); rg.connect(merger, 0, 1)
      merger.connect(master); L.start(); R.start()
      nodes.push(L, R, lg, rg, merger)
    } else if (preset.type === 'isochronic') {
      const osc = ac.createOscillator(); osc.type = 'sine'; osc.frequency.value = 200
      const modGain = ac.createGain(); modGain.gain.value = 0.5
      const lfo = ac.createOscillator(); lfo.frequency.value = preset.hz
      const lfoG = ac.createGain(); lfoG.gain.value = 0.5
      lfo.connect(lfoG); lfoG.connect(modGain.gain)
      osc.connect(modGain); modGain.connect(master)
      osc.start(); lfo.start()
      nodes.push(osc, modGain, lfo, lfoG)
    } else {
      const osc = ac.createOscillator(); osc.type = 'sine'; osc.frequency.value = preset.hz
      const osc2 = ac.createOscillator(); osc2.type = 'sine'; osc2.frequency.value = preset.hz * 1.5
      const g2 = ac.createGain(); g2.gain.value = 0.12
      osc.connect(master); osc2.connect(g2); g2.connect(master)
      osc.start(); osc2.start(); nodes.push(osc, osc2, g2)
    }

    nodesRef.current = nodes; setPlaying(preset.id); startWave()
    showToast(`▶ ${preset.name} — ${preset.hz} Hz`)
    timerRef.current = setInterval(() => addFreqMinute(), 60000)
  }

  function setVol(v: number) {
    setVolume(v)
    if (masterRef.current) masterRef.current.gain.value = v
  }

  useEffect(() => () => stopAll(), [])
  const currentPreset = FREQUENCIES.find(f => f.id === playing)

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>🎵 Frequency Generator</h1>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>Tap to play · Binaural beats require headphones 🎧</p>
      </div>

      {/* Player bar */}
      {playing && currentPreset && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '14px',
          background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: '12px', padding: '12px 16px',
        }}>
          {/* Vis */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '24px' }}>
            {[20,12,18,10,16].map((h,i) => (
              <div key={i} style={{
                width: '3px', height: `${h}px`, borderRadius: '2px', background: '#10b981',
                transformOrigin: 'bottom',
                animation: `vis-bar ${0.6 + i * 0.1}s ease-in-out ${i * 0.12}s infinite alternate`,
              }} />
            ))}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '14px', fontWeight: 600 }}>{currentPreset.name}</p>
            <p style={{ fontSize: '12px', color: '#6b7280' }}>{currentPreset.hz} Hz · {currentPreset.when}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '13px', color: '#6b7280' }}>🔊</span>
            <input type="range" min="0" max="1" step="0.05" value={volume}
              onChange={e => setVol(parseFloat(e.target.value))}
              style={{ width: '70px', accentColor: '#10b981' }} />
          </div>
          <button onClick={stopAll} style={{
            width: '32px', height: '32px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)', border: 'none',
            color: '#d1d5db', cursor: 'pointer', fontSize: '14px',
          }}>⏹</button>
        </div>
      )}

      {/* Waveform */}
      {playing && (
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '10px', height: '64px' }}>
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
        </div>
      )}

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
        {FREQUENCIES.map(f => {
          const isPlaying = playing === f.id
          const hzColor = HZ_COLORS[f.color] ?? '#10b981'
          return (
            <button key={f.id} onClick={() => play(f)} style={{
              textAlign: 'left', padding: '16px', borderRadius: '12px', cursor: 'pointer',
              border: isPlaying ? `1px solid ${hzColor}40` : '1px solid rgba(255,255,255,0.07)',
              background: isPlaying ? `${hzColor}0d` : 'rgba(255,255,255,0.02)',
              transition: 'all 0.2s',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <span style={{ fontSize: '22px', fontWeight: 700, color: hzColor, fontVariantNumeric: 'tabular-nums' }}>
                  {f.hz} <span style={{ fontSize: '12px', fontWeight: 400 }}>Hz</span>
                </span>
                <span style={{ fontSize: '16px', color: '#9ca3af' }}>{isPlaying ? '⏸' : '▶'}</span>
              </div>
              <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: '#e8e8f2' }}>{f.name}</p>
              <p style={{ fontSize: '12px', color: '#6b7280', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {f.desc}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px' }}>
                <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '99px', ...TYPE_STYLE[f.type] }}>
                  {f.type}
                </span>
                {f.needsHeadphones && <span style={{ fontSize: '10px', color: '#6b7280' }}>🎧 required</span>}
              </div>
            </button>
          )
        })}
      </div>

      <div style={{ background: 'rgba(168,85,247,0.06)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: '12px', padding: '14px 16px' }}>
        <p style={{ fontSize: '12px', color: '#9ca3af', lineHeight: 1.7 }}>
          <strong style={{ color: '#c084fc' }}>🎧 Binaural beats</strong> require headphones — the effect comes from two slightly different frequencies in each ear. Isochronic and solfeggio work on any speaker. Keep volume low-moderate. Allow 10+ min for entrainment.
        </p>
      </div>

      <p style={{ fontSize: '12px', color: '#4b5563', textAlign: 'center' }}>
        Today: {freqMinutesToday} min listened
      </p>
    </div>
  )
}
