'use client'

import { Check, Star, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useEffect, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'brand' | 'info'

const toneCls: Record<Tone, string> = {
  neutral: 'bg-muted text-muted-foreground',
  success: 'bg-success/15 text-success',
  warning: 'bg-gold/15 text-[#7d5b1f]',
  danger: 'bg-destructive/10 text-destructive',
  brand: 'bg-primary/10 text-primary',
  info: 'bg-sand text-foreground',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', toneCls[tone], className)}>
      {children}
    </span>
  )
}

const statusTone: Record<string, Tone> = {
  pending: 'warning',
  approved: 'success',
  accepted: 'success',
  rejected: 'danger',
  open: 'info',
  locked: 'brand',
  cancelled: 'danger',
  scheduled: 'info',
  paid: 'success',
  'on-hold': 'warning',
  published: 'success',
  hidden: 'neutral',
  initiated: 'success',
  awaiting: 'warning',
  delivered: 'success',
}

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return <Badge tone={statusTone[status] ?? 'neutral'}>{label ?? status.replace('-', ' ').replace(/^\w/, (c) => c.toUpperCase())}</Badge>
}

export function DemoTag({ children = 'Demo data', className }: { children?: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md border border-dashed border-gold/60 bg-gold/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#7d5b1f]', className)}>
      {children}
    </span>
  )
}

export function Rating({ value, count, size = 'sm' }: { value: number; count?: number; size?: 'sm' | 'md' }) {
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground">
      <Star className={cn('fill-gold text-gold', size === 'sm' ? 'size-3.5' : 'size-4')} aria-hidden="true" />
      <span className={cn('font-medium text-foreground', size === 'sm' ? 'text-xs' : 'text-sm')}>{value ? value.toFixed(1) : 'New'}</span>
      {count !== undefined && <span className={size === 'sm' ? 'text-xs' : 'text-sm'}>({count})</span>}
      <span className="sr-only">out of 5 stars</span>
    </span>
  )
}

export function Timeline({ stages, current, cancelled, compact }: { stages: readonly string[]; current: number; cancelled?: boolean; compact?: boolean }) {
  return (
    <ol className={cn('flex flex-col', compact ? 'gap-3' : 'gap-0')}>
      {stages.map((s, i) => {
        const done = i < current || (i === current && i === stages.length - 1)
        const active = i === current && !done
        return (
          <li key={s} className="relative flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all duration-500',
                  done && !cancelled && 'border-secondary bg-secondary text-secondary-foreground',
                  active && !cancelled && 'border-primary bg-primary/10 text-primary ring-4 ring-primary/10',
                  !done && !active && 'border-border bg-card text-muted-foreground',
                  cancelled && (done || active) && 'border-destructive/50 bg-destructive/10 text-destructive',
                )}
              >
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              {!compact && i < stages.length - 1 && (
                <span className={cn('my-1 w-0.5 flex-1 min-h-6 rounded-full transition-colors duration-700', i < current ? 'bg-secondary' : 'bg-border')} />
              )}
            </div>
            <div className={cn('pb-5', compact && 'pb-0')}>
              <p className={cn('text-sm font-medium', done || active ? 'text-foreground' : 'text-muted-foreground')}>{s}</p>
              {active && !cancelled && <p className="text-xs text-primary">In progress</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close dialog" className="absolute inset-0 bg-foreground/40 backdrop-blur-[2px] animate-in fade-in duration-200" onClick={onClose} />
      <div
        className={cn(
          'relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300 sm:rounded-2xl sm:zoom-in-95',
          wide ? 'sm:max-w-2xl' : 'sm:max-w-md',
        )}
      >
<div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
      <h2 className="font-serif text-lg font-semibold text-foreground">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted-foreground hover:bg-muted" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
<div className="min-h-0 overflow-y-auto px-6 py-5">{children}</div>
      {footer && <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border bg-muted/40 px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function Drawer({ open, onClose, title, children, side = 'right' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: 'left' | 'right' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close panel" className="absolute inset-0 bg-foreground/40 animate-in fade-in duration-200" onClick={onClose} />
      <div
        className={cn(
          'absolute top-0 flex h-dvh w-full max-w-md flex-col bg-card shadow-2xl duration-300 animate-in',
          side === 'right' ? 'right-0 slide-in-from-right' : 'left-0 slide-in-from-left',
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-serif text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted-foreground hover:bg-muted" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cn('flex gap-1 overflow-x-auto rounded-full border border-border bg-muted/60 p-1', className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            'flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200',
            value === t.value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="rounded-full bg-primary/10 px-1.5 text-[11px] text-primary">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Field({ label, htmlFor, hint, error, children }: { label: string; htmlFor: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function Stitch({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('kv-stitch w-16 rounded-full opacity-80', className)} />
}

export function SectionHeading({ eyebrow, title, action, className }: { eyebrow?: string; title: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="flex flex-col gap-2">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>}
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-balance text-foreground md:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
      <p className="font-serif text-xl font-semibold">{title}</p>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{body}</p>
      {action}
    </div>
  )
}
