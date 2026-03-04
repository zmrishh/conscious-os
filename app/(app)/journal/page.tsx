'use client'

import { useState } from 'react'
import { useAppStore } from '@/store/app'
import { showToast } from '@/components/Toast'
import { format, parseISO } from 'date-fns'

const TAGS = [
  { id: 'meditation', label: '🧘 Meditation' }, { id: 'breathwork', label: '🌬 Breathwork' },
  { id: 'theta',      label: '🌀 Theta' },      { id: 'sync',       label: '⚡ Synchronicity' },
  { id: 'dream',      label: '🌙 Dream' },       { id: 'kundalini',  label: '🔥 Kundalini' },
  { id: 'frequency',  label: '🎵 Frequency' },   { id: 'manif',      label: '✨ Manifestation' },
]
const MOODS = ['😶', '😕', '😐', '😊', '🤩']

export default function JournalPage() {
  const { journal, addJournalEntry, deleteJournalEntry } = useAppStore()
  const [text, setText]   = useState('')
  const [tags, setTags]   = useState<string[]>([])
  const [mood, setMood]   = useState(3)

  function toggleTag(id: string) {
    setTags(p => p.includes(id) ? p.filter(t => t !== id) : [...p, id])
  }
  function save() {
    if (!text.trim()) { showToast('Write something first'); return }
    addJournalEntry({ date: new Date().toISOString(), text: text.trim(), tags, mood })
    setText(''); setTags([]); setMood(3)
    showToast('Entry saved ✓')
  }

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const todayCount = journal.filter(e => format(parseISO(e.date), 'yyyy-MM-dd') === todayStr).length
  const uniqueDays = new Set(journal.map(e => format(parseISO(e.date), 'yyyy-MM-dd'))).size

  const pg: React.CSSProperties = { maxWidth: '640px', margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }
  const card: React.CSSProperties = { background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '16px' }

  return (
    <div style={pg}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>📓 Journal</h1>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>Track practices, observations, synchronicities. 90 days builds the feedback loop.</p>
      </div>

      {/* New entry */}
      <div style={card}>
        <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '10px' }}>
          {format(new Date(), "EEEE, d MMMM yyyy '·' HH:mm")} IST
        </p>
        <textarea value={text} onChange={e => setText(e.target.value)}
          placeholder="What happened during practice today? Any imagery, feelings, synchronicities, observations..."
          style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none',
            fontSize: '14px', color: '#e8e8f2', resize: 'none', minHeight: '100px', lineHeight: 1.7,
            fontFamily: 'inherit' }} />

        {/* Mood */}
        <div style={{ marginTop: '12px' }}>
          <p style={{ fontSize: '11px', color: '#6b7280', marginBottom: '8px' }}>Energy / mood</p>
          <div style={{ display: 'flex', gap: '12px' }}>
            {MOODS.map((m, i) => (
              <button key={i} onClick={() => setMood(i + 1)} style={{
                fontSize: '20px', background: 'none', border: 'none', cursor: 'pointer',
                opacity: mood === i + 1 ? 1 : 0.35,
                transform: mood === i + 1 ? 'scale(1.25)' : 'scale(1)',
                transition: 'all 0.15s',
              }}>{m}</button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div style={{ marginTop: '12px' }}>
          <p style={{ fontSize: '11px', color: '#6b7280', marginBottom: '8px' }}>Tags</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {TAGS.map(t => (
              <button key={t.id} onClick={() => toggleTag(t.id)} style={{
                padding: '4px 12px', borderRadius: '99px', fontSize: '12px', cursor: 'pointer',
                border: tags.includes(t.id) ? '1px solid rgba(168,85,247,0.4)' : '1px solid rgba(255,255,255,0.07)',
                background: tags.includes(t.id) ? 'rgba(168,85,247,0.15)' : 'transparent',
                color: tags.includes(t.id) ? '#c084fc' : '#6b7280',
                transition: 'all 0.15s',
              }}>{t.label}</button>
            ))}
          </div>
        </div>

        <button onClick={save} style={{
          width: '100%', padding: '12px', borderRadius: '10px', marginTop: '14px',
          background: '#10b981', color: '#000', fontSize: '14px', fontWeight: 700,
          border: 'none', cursor: 'pointer',
        }}>Save Entry</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
        {[
          { val: journal.length, label: 'Total entries' },
          { val: todayCount,     label: 'Today' },
          { val: uniqueDays,     label: 'Days logged' },
        ].map(s => (
          <div key={s.label} style={{ ...card, textAlign: 'center', padding: '14px 8px' }}>
            <p style={{ fontSize: '26px', fontWeight: 700 }}>{s.val}</p>
            <p style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Entries */}
      {journal.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0' }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>📓</p>
          <p style={{ color: '#4b5563', fontSize: '14px' }}>No entries yet.<br/>Write your first one above.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {journal.map(entry => (
            <div key={entry.id} style={{ ...card }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' as const }}>
                <span style={{ fontSize: '16px' }}>{MOODS[(entry.mood ?? 3) - 1]}</span>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                  {format(parseISO(entry.date), 'EEE d MMM · HH:mm')}
                </span>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' as const, marginLeft: 'auto' }}>
                  {(entry.tags ?? []).map(t => {
                    const tag = TAGS.find(tg => tg.id === t)
                    return tag ? (
                      <span key={t} style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '99px', background: 'rgba(168,85,247,0.12)', color: '#a855f7' }}>
                        {tag.label}
                      </span>
                    ) : null
                  })}
                </div>
                <button onClick={() => deleteJournalEntry(entry.id)} style={{
                  background: 'none', border: 'none', color: '#374151', cursor: 'pointer',
                  fontSize: '14px', padding: '0 2px',
                }}>✕</button>
              </div>
              <p style={{ fontSize: '13px', color: '#d1d5db', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{entry.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
