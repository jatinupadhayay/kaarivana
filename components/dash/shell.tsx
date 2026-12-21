'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Bell, Menu } from 'lucide-react'
import { useKV, type Audience } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/kv/logo'
import { DemoTag, Drawer } from '@/components/kv/primitives'

export type NavItem = { href: string; label: string; icon: LucideIcon; count?: number }

export function DashShell({ audience, label, nav, footer, children }: { audience: Audience; label: string; nav: NavItem[]; footer?: ReactNode; children: ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const notices = useKV((s) => s.notices.filter((n) => n.to === audience))
  const markRead = useKV((s) => s.markRead)
  const unread = notices.filter((n) => !n.read).length
  const root = nav[0].href

  const NavList = (
    <nav aria-label={`${label} navigation`} className="flex flex-col gap-0.5">
      {nav.map((n) => {
        const active = n.href === root ? pathname === root : pathname.startsWith(n.href)
        return (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition', active ? 'bg-primary text-primary-foreground' : 'text-foreground/80 hover:bg-muted hover:text-foreground')}>
            <n.icon className="size-4" />
            <span className="flex-1">{n.label}</span>
            {!!n.count && <span className={cn('rounded-full px-1.5 text-[11px] font-semibold tabular-nums', active ? 'bg-primary-foreground/20' : 'bg-primary/10 text-primary')}>{n.count}</span>}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-dvh bg-muted/40">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-6 border-r border-border bg-card p-4 lg:flex">
        <Logo href={root} sub={label} />
        <div className="flex-1 overflow-y-auto">{NavList}</div>
        {footer}
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur md:px-8">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-muted lg:hidden" aria-label="Open menu"><Menu className="size-5" /></button>
          <span className="lg:hidden"><Logo href={root} sub={label} /></span>
          <DemoTag className="ml-auto hidden sm:inline-flex">Prototype · simulated backend</DemoTag>
          <div className="relative ml-auto sm:ml-0">
            <button onClick={() => { setBellOpen((o) => !o); if (!bellOpen) markRead(audience) }} aria-expanded={bellOpen} className="relative rounded-full p-2.5 hover:bg-muted" aria-label={`Notifications, ${unread} unread`}>
              <Bell className="size-5" />
              {unread > 0 && <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">{unread}</span>}
            </button>
            {bellOpen && (
              <div className="absolute right-0 top-12 w-80 rounded-2xl border border-border bg-card p-2 shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
                <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notifications</p>
                <ul className="max-h-80 overflow-y-auto">
                  {notices.length === 0 && <li className="px-3 py-4 text-sm text-muted-foreground">Nothing yet.</li>}
                  {notices.slice(0, 8).map((n) => (
                    <li key={n.id}>
                      <Link href={n.href ?? '#'} onClick={() => setBellOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-muted">
                        <p className="text-sm font-medium">{n.title}</p>
                        <p className="line-clamp-1 text-xs text-muted-foreground">{n.body}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </header>
        <main className="kv-fade-up mx-auto max-w-7xl px-4 py-8 md:px-8" key={pathname}>{children}</main>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title={label} side="left">
        {NavList}
      </Drawer>
    </div>
  )
}

export function PageTitle({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">{title}</h1>
        {body && <p className="mt-1 text-sm text-muted-foreground">{body}</p>}
      </div>
      {action}
    </div>
  )
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-serif text-3xl font-semibold tabular-nums">{value}</span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  )
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
      {empty && <p className="p-8 text-center text-sm text-muted-foreground">Nothing here right now.</p>}
    </div>
  )
}
