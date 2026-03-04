'use client'

import { useState } from 'react'
import { useAppStore } from '@/store/app'
import { showToast } from '@/components/Toast'
import { format, parseISO } from 'date-fns'

const TAGS = [
  { id: 'meditation', label: '🧘 Meditation' },
  { id: 'breathwork', label: '🌬 Breathwork' },
  { id: 'theta',      label: '🌀 Theta' },
  { id: 'sync',       label: '⚡ Synchronicity' },
  { id: 'dream',      label: '🌙 Dream' },
  { id: 'kundalini',  label: '🔥 Kundalini' },
  { id: 'frequency',  label: '🎵 Frequency' },
  { id: 'manif',      label: '✨ Manifestation' },
]

const MOODS = ['😶', '😕', '😐', '😊', '🤩']

export default function JournalPage() {
  const { journal, addJournalEntry, deleteJournalEntry } = useAppStore()
  const [text, setText] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [mood, setMood] = useState(3)

  function toggleTag(id: string) {
    setTags(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id])
  }

  function save() {
    if (!text.trim()) { showToast('Write something first'); return }
    addJournalEntry({ date: new Date().toISOString(), text: text.trim(), tags, mood })
    setText(''); setTags([]); setMood(3)
    showToast('Entry saved ✓')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">📓 Journal</h1>
        <p className="text-gray-500 text-sm mt-1">
          Track practices, observations, synchronicities. 90 days builds the feedback loop.
        </p>
      </div>

      {/* New entry */}
      <div className="bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-4 space-y-4">
        <p className="text-xs text-gray-500">
          {format(new Date(), "EEEE, d MMMM yyyy '·' HH:mm")} IST
        </p>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="What happened during practice today? Any imagery, feelings, synchronicities, observations..."
          className="w-full bg-transparent text-sm text-gray-200 placeholder-gray-600 resize-none outline-none min-h-[100px] leading-relaxed"
        />
        {/* Mood */}
        <div>
          <p className="text-xs text-gray-500 mb-2">Energy / mood</p>
          <div className="flex gap-3">
            {MOODS.map((m, i) => (
              <button key={i} onClick={() => setMood(i + 1)}
                className={`text-xl transition-all ${mood === i + 1 ? 'scale-125' : 'opacity-40 hover:opacity-70'}`}>
                {m}
              </button>
            ))}
          </div>
        </div>
        {/* Tags */}
        <div>
          <p className="text-xs text-gray-500 mb-2">Tags</p>
          <div className="flex flex-wrap gap-2">
            {TAGS.map(t => (
              <button key={t.id} onClick={() => toggleTag(t.id)}
                className={`px-2.5 py-1 rounded-full text-xs transition-all border
                  ${tags.includes(t.id)
                    ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                    : 'bg-transparent border-white/[0.07] text-gray-500 hover:text-gray-300'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <button onClick={save}
          className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-sm hover:bg-emerald-400 transition-colors">
          Save Entry
        </button>
      </div>

      {/* Stats */}
      <div className="flex gap-3 text-center">
        <div className="flex-1 bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-3">
          <p className="text-2xl font-bold">{journal.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total entries</p>
        </div>
        <div className="flex-1 bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-3">
          <p className="text-2xl font-bold">
            {journal.filter(e => format(parseISO(e.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Today</p>
        </div>
        <div className="flex-1 bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-3">
          <p className="text-2xl font-bold">
            {new Set(journal.map(e => format(parseISO(e.date), 'yyyy-MM-dd'))).size}
          </p>
          <p className="text-xs text-gray-500 mt-1">Days logged</p>
        </div>
      </div>

      {/* Entries */}
      {journal.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-3">📓</p>
          <p className="text-gray-600 text-sm">No entries yet.<br/>Write your first one above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {journal.map(entry => (
            <div key={entry.id} className="bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm">{MOODS[(entry.mood ?? 3) - 1]}</span>
                <span className="text-xs text-gray-500">
                  {format(parseISO(entry.date), "EEE d MMM · HH:mm")}
                </span>
                <div className="flex gap-1.5 ml-auto">
                  {(entry.tags ?? []).map(t => {
                    const tag = TAGS.find(tg => tg.id === t)
                    return tag ? (
                      <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400">
                        {tag.label}
                      </span>
                    ) : null
                  })}
                </div>
                <button onClick={() => deleteJournalEntry(entry.id)}
                  className="text-gray-700 hover:text-red-400 transition-colors text-xs ml-1">✕</button>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{entry.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
