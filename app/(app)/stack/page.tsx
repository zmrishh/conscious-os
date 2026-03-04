'use client'

import { SUPPLEMENTS, ROADMAP } from '@/lib/data'
import { useState } from 'react'

const ROAD_COLORS: Record<string, string> = {
  green: '#10b981', amber: '#f59e0b', teal: '#06b6d4', purple: '#a855f7',
}

export default function StackPage() {
  const [openPrinc, setOpenPrinc] = useState<number | null>(null)
  const pg: React.CSSProperties = { maxWidth: '640px', margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '24px' }
  const sh: React.CSSProperties = { fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }
  const card: React.CSSProperties = { background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '16px' }

  const PRINCIPLES = [
    { icon: '👁',  title: 'The Observer',            desc: 'The ability to watch your thoughts without being them. Happens naturally through consistent meditation — cannot be forced. Keep sitting.' },
    { icon: '🫀', title: 'The Body as Instrument',   desc: 'Every emotion has a physical location. Fear: chest/gut. Grief: throat. Anger: jaw/shoulders. Track WHERE you feel things. When you find tension — breathe directly into it.' },
    { icon: '📡', title: 'Frequency Hygiene',        desc: 'Your dominant emotional state broadcasts a frequency that filters reality (RAS), attracts resonant experiences, and affects people around you (heart field measurable 3+ feet away).' },
    { icon: '🔄', title: 'The Feedback Loop',        desc: 'Date, practice, duration, observations. 90 days. The correlations between inner state and outer life will be more convincing than anything in this document. You are your own lab.' },
    { icon: '☯',  title: 'The Paradox',              desc: 'The harder you try to have experiences, the less they come. Grasping is high-cortisol beta — the exact opposite of the theta state. Show up. Do the work. Release attachment to outcomes. The practice IS the point.' },
  ]

  return (
    <div style={pg}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>💊 The Stack</h1>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>Biochemical support layer. All available in India online.</p>
      </div>

      {/* Supplements */}
      <div>
        <p style={sh as React.CSSProperties}>Supplements</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
          {SUPPLEMENTS.map(s => {
            const borderColor =
              s.color === 'green'  ? '#10b981' : s.color === 'teal' ? '#06b6d4' :
              s.color === 'gold'   ? '#f59e0b' : s.color === 'purple' ? '#a855f7' :
              s.color === 'red'    ? '#ef4444' : '#f59e0b'
            return (
              <div key={s.name} style={{ ...card, borderTop: `2px solid ${borderColor}`, paddingTop: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '22px' }}>{s.icon}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '13px', fontWeight: 600 }}>{s.name}</p>
                    <p style={{ fontSize: '11px', color: '#f59e0b', fontFamily: 'monospace', marginTop: '2px' }}>{s.dose}</p>
                  </div>
                  <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.06)', padding: '4px 8px', borderRadius: '6px', color: '#9ca3af', whiteSpace: 'nowrap' as const }}>
                    {s.timing}
                  </span>
                </div>
                <p style={{ fontSize: '11px', color: '#6b7280', lineHeight: 1.6, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                  {s.why}
                </p>
                <p style={{ fontSize: '10px', color: '#4b5563', marginTop: '6px' }}>Add in Phase {s.phase}</p>
              </div>
            )
          })}
        </div>
        <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '10px', padding: '12px', marginTop: '12px' }}>
          <p style={{ fontSize: '12px', color: '#9ca3af', lineHeight: 1.7 }}>
            <strong style={{ color: '#f87171' }}>⚠️ Not medical advice.</strong> Research each before starting. Start one at a time. Most are food-derived at these doses and safe for healthy adults.
          </p>
        </div>
      </div>

      {/* Integration principles */}
      <div>
        <p style={sh as React.CSSProperties}>Integration Principles</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {PRINCIPLES.map((p, i) => (
            <div key={p.title} style={card}>
              <button onClick={() => setOpenPrinc(openPrinc === i ? null : i)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
                background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0,
              }}>
                <span style={{ fontSize: '20px' }}>{p.icon}</span>
                <span style={{ flex: 1, fontSize: '14px', fontWeight: 600, color: '#e8e8f2' }}>{p.title}</span>
                <span style={{ color: '#6b7280', fontSize: '11px' }}>{openPrinc === i ? '▴' : '▾'}</span>
              </button>
              {openPrinc === i && (
                <p style={{ fontSize: '13px', color: '#9ca3af', lineHeight: 1.7, marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  {p.desc}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Roadmap */}
      <div>
        <p style={sh as React.CSSProperties}>📈 Progression Roadmap</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {ROADMAP.map(r => {
            const color = ROAD_COLORS[r.color] ?? '#10b981'
            return (
              <div key={r.period} style={{ ...card, borderLeft: `3px solid ${color}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color, fontFamily: 'monospace' }}>{r.period}</span>
                  <span style={{ fontSize: '14px', fontWeight: 600 }}>{r.title}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '10px' }}>
                  {r.items.map((item, i) => (
                    <p key={i} style={{ fontSize: '12px', color: '#9ca3af', display: 'flex', gap: '8px' }}>
                      <span style={{ color, flexShrink: 0 }}>✦</span>{item}
                    </p>
                  ))}
                </div>
                <p style={{ fontSize: '12px', color: '#6b7280', fontStyle: 'italic', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                  Goal: {r.goal}
                </p>
                {r.supplements.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' as const }}>
                    {r.supplements.map(s => (
                      <span key={s} style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '99px', background: 'rgba(255,255,255,0.06)', color: '#9ca3af' }}>
                        💊 {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Synthesis */}
      <div style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(6,182,212,0.08))', border: '1px solid rgba(168,85,247,0.2)', borderRadius: '16px', padding: '28px', textAlign: 'center' }}>
        <p style={{ fontSize: '18px', fontWeight: 700, marginBottom: '14px' }}>🧭 The One-Page Synthesis</p>
        <p style={{ fontSize: '14px', color: '#d1d5db', lineHeight: 1.9, maxWidth: '480px', margin: '0 auto' }}>
          <strong style={{ color: '#c084fc' }}>You are a consciousness field, temporarily focused in a biological instrument.</strong>
          <br/><br/>
          The practices are not adding something supernatural. They are removing obstructions — calcification, cortisol, blue light, fluoride, chronic beta-state, unprocessed emotion — that prevent what is already natural.
          <br/><br/>
          <em style={{ color: '#6b7280' }}>"The map is not the territory. The territory is your direct experience."</em>
        </p>
      </div>
    </div>
  )
}
