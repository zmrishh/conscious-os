export interface FrequencyPreset {
  id: string
  hz: number
  name: string
  desc: string
  purpose: string
  type: 'binaural' | 'isochronic' | 'solfeggio'
  when: string
  color: string
  carrierHz?: number
  needsHeadphones: boolean
}

export const FREQUENCIES: FrequencyPreset[] = [
  {
    id: 'gamma40', hz: 40, name: 'Gamma Focus', type: 'isochronic',
    desc: 'Focus, working memory, creativity',
    purpose: 'Davidson 2004 (PNAS): gamma synchrony found in experienced meditators — never seen in controls. Use during deep work sessions.',
    when: 'Morning work sessions', color: 'cyan', needsHeadphones: false,
  },
  {
    id: 'theta6', hz: 6, name: 'Deep Theta', type: 'binaural',
    desc: 'Manifestation, subconscious access, hypnagogic imagery',
    purpose: 'The meditation and visualization window. Subconscious becomes accessible at 4–8 Hz. 10+ min for entrainment.',
    when: 'Meditation sessions', color: 'purple', needsHeadphones: true, carrierHz: 200,
  },
  {
    id: 'schumann', hz: 7.83, name: 'Schumann Resonance', type: 'isochronic',
    desc: "Earth's natural electromagnetic frequency",
    purpose: 'Theta/alpha boundary. Biofield re-synchronization. Best combined with barefoot grounding outdoors.',
    when: 'Any time — especially grounding', color: 'green', needsHeadphones: false,
  },
  {
    id: 'delta3', hz: 3, name: 'Delta Sleep', type: 'binaural',
    desc: 'Deep sleep induction, sleep architecture deepening',
    purpose: 'Use 30 min before sleep. Accelerates sleep onset. Deepens REM architecture. DMT-peak phase occurs in final 2 hours.',
    when: '30 min before sleep', color: 'blue', needsHeadphones: true, carrierHz: 200,
  },
  {
    id: 'sol396', hz: 396, name: '396 Hz — Root', type: 'solfeggio',
    desc: 'Fear and guilt clearing, root chakra activation',
    purpose: 'Foundation work. Use when stability feels off, survival anxiety is high, or starting a new protocol phase.',
    when: 'Any — morning if anxious', color: 'amber', needsHeadphones: false,
  },
  {
    id: 'sol528', hz: 528, name: '528 Hz — Repair', type: 'solfeggio',
    desc: 'Transformation, repair, "Love frequency"',
    purpose: 'Core of any healing or manifestation protocol. Solar plexus activation. Use as default background during work.',
    when: 'Work / study background', color: 'amber', needsHeadphones: false,
  },
  {
    id: 'sol741', hz: 741, name: '741 Hz — Third Eye', type: 'solfeggio',
    desc: 'Intuition, problem-solving, pineal activation',
    purpose: 'Throat and third eye. Best in evenings before meditation. Pairs with Trataka practice.',
    when: 'Evening before meditation', color: 'amber', needsHeadphones: false,
  },
  {
    id: 'sol963', hz: 963, name: '963 Hz — Crown', type: 'solfeggio',
    desc: 'Crown chakra, unity consciousness',
    purpose: 'Pure awareness states. Use only during deep meditation or Monroe Gateway practice. Do not use as background.',
    when: 'Deep meditation only', color: 'amber', needsHeadphones: false,
  },
]

export const BREATH_MODES = {
  '478': {
    label: '4-7-8 (Daily Reset)',
    desc: 'Daily system reset. Activates parasympathetic NS within 90 seconds. Shifts beta → alpha/theta. Do before your phone every morning. 4 cycles.',
    phases: [
      { name: 'Inhale',  dur: 4, dir: 'in'   as const },
      { name: 'Hold',    dur: 7, dir: 'hold' as const },
      { name: 'Exhale',  dur: 8, dir: 'out'  as const },
    ],
    totalCycles: 4,
  },
  'box': {
    label: 'Box (4-4-4-4)',
    desc: 'Used by Navy SEALs for stress control under pressure. Equal 4-count phases. Excellent pre-performance, pre-meeting, or mid-anxiety protocol.',
    phases: [
      { name: 'Inhale',  dur: 4, dir: 'in'        as const },
      { name: 'Hold',    dur: 4, dir: 'hold'      as const },
      { name: 'Exhale',  dur: 4, dir: 'out'       as const },
      { name: 'Hold',    dur: 4, dir: 'hold-empty' as const },
    ],
    totalCycles: 4,
  },
  'coherence': {
    label: 'Heart Coherence (5-5)',
    desc: 'HeartMath protocol. Synchronizes heart rhythm, ANS, and brain into coherence. The carrier wave for manifestation. Use for Manifestation Step 2.',
    phases: [
      { name: 'Inhale',  dur: 5, dir: 'in'  as const },
      { name: 'Exhale',  dur: 5, dir: 'out' as const },
    ],
    totalCycles: 6,
  },
  'wimhof': {
    label: 'Wim Hof (30 breaths)',
    desc: '30 rapid deep breaths pacer. In through nose, full exhale through mouth. One breath every 1.5 sec. After 30, proceed to retention phase.',
    phases: [
      { name: 'Breathe', dur: 2, dir: 'in' as const },
    ],
    totalCycles: 30,
  },
} as const

export type BreathModeKey = keyof typeof BREATH_MODES

export const SUPPLEMENTS = [
  {
    name: 'Magnesium Glycinate',
    dose: '200–400mg',
    timing: 'Before sleep',
    icon: '🫧',
    why: 'Deep sleep quality and pineal activation. GABA modulation. Muscle relaxation. Glycinate form is most bioavailable — no digestive issues. Start with 200mg.',
    phase: 1, color: 'green',
  },
  {
    name: "Lion's Mane",
    dose: '500mg–1g',
    timing: 'Morning with food',
    icon: '🍄',
    why: 'Stimulates NGF (nerve growth factor) and BDNF. Neurogenesis support. Cognitive enhancement. Stack with meditation — synergistic effect. Use extract form.',
    phase: 2, color: 'teal',
  },
  {
    name: 'Ashwagandha (KSM-66)',
    dose: '300–600mg',
    timing: 'Evening',
    icon: '🌿',
    why: 'Cortisol reduction (up to 27.9% in clinical trials). HPA axis balance. Reduces anxiety baseline. Improves sleep onset. Must be KSM-66 extract.',
    phase: 2, color: 'gold',
  },
  {
    name: 'Boron',
    dose: '3mg',
    timing: 'Morning',
    icon: '🔬',
    why: 'Competes with fluoride for absorption — reduces pineal calcification. Also supports testosterone and cognitive function. Low dose, high leverage.',
    phase: 4, color: 'purple',
  },
  {
    name: 'Raw Cacao',
    dose: '10–15g',
    timing: '30 min pre-meditation',
    icon: '🍫',
    why: 'Contains anandamide (bliss molecule) + PEA. MAO inhibitors in cacao extend their half-life. Mild psychoactive. Use raw/ceremonial only — not processed cocoa.',
    phase: 3, color: 'red',
  },
  {
    name: 'Tamarind (food)',
    dose: 'Daily in meals',
    timing: 'With food',
    icon: '🌰',
    why: "Native to Tamil Nadu cuisine — you already have access. Research shows tamarind reduces blood fluoride levels: direct pineal decalcification. Just eat it.",
    phase: 1, color: 'amber',
  },
]

export const ROADMAP = [
  {
    period: 'Month 1–3',
    title: 'The Substrate',
    color: 'green',
    items: [
      'Daily: morning sun + 4-7-8 + 10 min meditation + no screens',
      '3×/week: Wim Hof full protocol',
      'Weekly: 30 min barefoot grounding walk',
      'Supplement: Magnesium glycinate before sleep',
      'Tamarind in daily meals',
    ],
    goal: 'Consistency. The practice IS the transformation at this stage. Don\'t chase experiences.',
    supplements: ['Magnesium Glycinate', 'Tamarind (food)'],
  },
  {
    period: 'Month 3–6',
    title: 'The Depth Entry',
    color: 'amber',
    items: [
      'Add: Theta meditation 20 min daily (6 Hz binaural)',
      'Add: Trataka 10 min, 3×/week',
      'Add: Kapalabhati post-Wim Hof',
      'Add: 528 Hz solfeggio background during work',
      "Add: Lion's Mane 500mg morning",
    ],
    goal: 'First theta imagery. Third eye pressure sensations. Vivid dream recall improves.',
    supplements: ["Lion's Mane", 'Ashwagandha (KSM-66)'],
  },
  {
    period: 'Month 6–12',
    title: 'The Opening',
    color: 'teal',
    items: [
      'Add: Full manifestation protocol every morning',
      'Add: HeartMath 5-5 coherence daily',
      'Add: Chakra work bottom-up (one per week)',
      'Add: Monroe Focus 10, 1×/week',
      'Add: Raw cacao 30 min pre-meditation',
    ],
    goal: 'Consistent theta states. Verifiable synchronicities. Occasional lucid dreams.',
    supplements: ['Raw Cacao'],
  },
  {
    period: 'Month 12+',
    title: 'The Advanced Practice',
    color: 'purple',
    items: [
      'Monroe Focus 10 → 12 stabilisation',
      'Kundalini activation (lower chakras stable first)',
      'CRV practice (rvtraining.com — free protocols)',
      'Boron 3mg daily',
    ],
    goal: 'Extended non-ordinary states. Non-local access. Stable witness perspective outside meditation.',
    supplements: ['Boron'],
  },
]
