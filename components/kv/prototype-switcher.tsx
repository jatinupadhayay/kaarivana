'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Layers, Store, ShieldCheck, Palette, Route, X, ShoppingBag } from 'lucide-react'

const links = [
  { href: '/', label: 'Customer website', icon: ShoppingBag },
  { href: '/vendor/products', label: 'Artist / Vendor portal', icon: Store },
  { href: '/admin/products', label: 'Admin dashboard', icon: ShieldCheck },
  { href: '/prototype', label: 'Prototype flows A–H', icon: Route },
  { href: '/design-system', label: 'Design system', icon: Palette },
]

export function PrototypeSwitcher() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  if (pathname.startsWith('/admin') || pathname.startsWith('/vendor')) return null
  return (
    <div className="fixed bottom-4 left-4 z-[90]">
      {open && (
        <div className="mb-3 w-64 rounded-2xl border border-border bg-card p-2 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Prototype navigator</p>
          <nav aria-label="Prototype sections">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition hover:bg-muted"
              >
                <l.icon className="size-4 text-primary" />
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="px-3 pt-2 pb-2 text-xs leading-relaxed text-muted-foreground">
            The public storefront is a prototype. Artist listings and admin approvals are connected to Supabase.
          </p>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-11 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background shadow-lg transition hover:scale-105 active:scale-95"
      >
        {open ? <X className="size-4" /> : <Layers className="size-4" />}
        Prototype
      </button>
    </div>
  )
}
