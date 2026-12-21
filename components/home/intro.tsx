'use client'

import { useEffect, useState } from 'react'
import { useKV } from '@/lib/store'
import { LogoMark } from '@/components/kv/logo'

export function Intro() {
  const seen = useKV((s) => s.introSeen)
  const setSeen = useKV((s) => s.setIntroSeen)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (seen) return
    const t1 = setTimeout(() => setLeaving(true), 1900)
    const t2 = setTimeout(() => setSeen(), 2500)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [seen, setSeen])

  if (seen) return null
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-background transition-all duration-700 ${leaving ? 'pointer-events-none -translate-y-4 opacity-0' : 'opacity-100'}`}
      onClick={() => setSeen()}
    >
      <div className="kv-fade-up">
        <LogoMark className="size-64 shadow-sm md:size-72" />
      </div>
    </div>
  )
}
