'use client'

import { useEffect, useState } from 'react'

interface ToastProps {
  message: string
  visible: boolean
}

let _showToast: ((msg: string) => void) | null = null

export function showToast(msg: string) {
  _showToast?.(msg)
}

export function Toast() {
  const [msg, setMsg] = useState('')
  const [visible, setVisible] = useState(false)
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    _showToast = (m: string) => {
      setMsg(m)
      setVisible(true)
      if (timer) clearTimeout(timer)
      const t = setTimeout(() => setVisible(false), 2800)
      setTimer(t)
    }
    return () => { _showToast = null }
  }, [])

  return (
    <div className={`
      fixed top-16 right-4 z-[200] bg-[#1a1a2e] border border-emerald-500/30
      rounded-xl px-4 py-3 text-sm shadow-xl max-w-[280px]
      transition-all duration-300
      ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-[120%]'}
    `}>
      {msg}
    </div>
  )
}
