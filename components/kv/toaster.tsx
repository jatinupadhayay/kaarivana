'use client'

import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useKV } from '@/lib/store'
import { cn } from '@/lib/utils'

export function Toaster() {
  const toasts = useKV((s) => s.toasts)
  const dismiss = useKV((s) => s.dismissToast)
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
      {toasts.map((t) => {
        const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? XCircle : Info
        return (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-lg animate-in fade-in slide-in-from-top-2 duration-300"
          >
            <Icon
              className={cn(
                'mt-0.5 size-5',
                t.tone === 'success' && 'text-success',
                t.tone === 'error' && 'text-destructive',
                t.tone === 'info' && 'text-primary',
              )}
            />
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">{t.title}</p>
              {t.body && <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{t.body}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="rounded-full p-1 text-muted-foreground hover:bg-muted" aria-label="Dismiss notification">
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
