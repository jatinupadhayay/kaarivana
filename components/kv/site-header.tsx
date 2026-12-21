'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Bell, ChevronDown, Heart, Menu, Search, ShoppingBag, User } from 'lucide-react'
import { categories } from '@/lib/data'
import { useKV } from '@/lib/store'
import { btn, inr } from '@/lib/ui'
import { Logo } from './logo'
import { Drawer } from './primitives'

export function SiteHeader() {
  const router = useRouter()
  const cart = useKV((s) => s.cart)
  const products = useKV((s) => s.products)
  const wishCount = useKV((s) => s.wishlist.length)
  const unread = useKV((s) => s.notices.filter((n) => n.to === 'customer' && !n.read).length)
  const setQty = useKV((s) => s.setQty)
  const [q, setQ] = useState('')
  const [catsOpen, setCatsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  const count = cart.reduce((a, c) => a + c.qty, 0)
  const lines = cart.map((c) => ({ ...c, product: products.find((p) => p.id === c.productId)! })).filter((l) => l.product)
  const subtotal = lines.reduce((a, l) => a + l.product.price * l.qty, 0)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    router.push(`/shop?q=${encodeURIComponent(q)}`)
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="bg-foreground px-4 py-2 text-center text-xs text-background">
        Free shipping above ₹1,999 · Every piece handmade by verified Indian artisans
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:px-6">
        <button className="rounded-full p-2 hover:bg-muted lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Primary">
          <div className="relative" onMouseLeave={() => setCatsOpen(false)} onKeyDown={(event) => event.key === 'Escape' && setCatsOpen(false)}>
            <button
              onClick={() => setCatsOpen(true)}
              aria-expanded={catsOpen}
              className="flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              Categories <ChevronDown className={`size-4 transition-transform duration-200 ${catsOpen ? 'rotate-180' : ''}`} />
            </button>
            {catsOpen && (
              <div className="absolute left-0 top-full pt-2">
                <div className="grid w-[520px] grid-cols-2 gap-1 rounded-2xl border border-border bg-card p-3 shadow-xl animate-in fade-in slide-in-from-top-1 duration-200">
                  {categories.map((c) => (
                    <Link key={c.id} href={`/shop?category=${c.id}`} onClick={() => setCatsOpen(false)} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-muted">
                      <Image src={c.image} alt="" width={44} height={44} className="size-11 rounded-lg object-cover" />
                      <span className="flex flex-col">
                        <span className="text-sm font-medium">{c.name}</span>
                        <span className="text-xs text-muted-foreground">{c.blurb}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Link href="/shop" className="rounded-full px-3 py-2 text-sm font-medium hover:bg-muted">Ready-made</Link>
          <Link href="/custom" className="rounded-full px-3 py-2 text-sm font-medium hover:bg-muted">Custom orders</Link>
          <Link href="/artists" className="rounded-full px-3 py-2 text-sm font-medium hover:bg-muted">Artists</Link>
        </nav>

        <form onSubmit={submit} className="ml-auto hidden flex-1 md:flex md:max-w-xs" role="search">
          <label htmlFor="site-search" className="sr-only">Search handmade products</label>
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="site-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search sarees, pottery, Dhokra…"
              className="h-10 w-full rounded-full border border-input bg-card pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-0.5 md:ml-2">
          <Link href="/account?tab=notifications" className="relative rounded-full p-2.5 hover:bg-muted" aria-label={`Notifications, ${unread} unread`}>
            <Bell className="size-5" />
            {unread > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary" />}
          </Link>
          <Link href="/account?tab=wishlist" className="relative hidden rounded-full p-2.5 hover:bg-muted sm:block" aria-label={`Wishlist, ${wishCount} items`}>
            <Heart className="size-5" />
            {wishCount > 0 && <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">{wishCount}</span>}
          </Link>
          <Link href="/account" className="rounded-full p-2.5 hover:bg-muted" aria-label="Account">
            <User className="size-5" />
          </Link>
          <button onClick={() => setCartOpen(true)} className="relative rounded-full p-2.5 hover:bg-muted" aria-label={`Cart, ${count} items`}>
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span key={count} className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground animate-in zoom-in duration-300">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" side="left">
        <div className="flex flex-col gap-6 p-5">
          <form onSubmit={submit} role="search">
            <label htmlFor="mobile-search" className="sr-only">Search</label>
            <input id="mobile-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search handmade…" className="h-11 w-full rounded-full border border-input bg-card px-4 text-sm outline-none focus:border-primary" />
          </form>
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {[
              ['/shop', 'Ready-made products'],
              ['/custom', 'Create a custom order'],
              ['/artists', 'Meet the artists'],
              ['/account', 'My account'],
              ['/track', 'Track an order'],
              ['/vendor/apply', 'Sell on Kaarivana'],
            ].map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium hover:bg-muted">
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2">
            <p className="px-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Categories</p>
            {categories.map((c) => (
              <Link key={c.id} href={`/shop?category=${c.id}`} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-muted">
                <Image src={c.image} alt="" width={36} height={36} className="size-9 rounded-lg object-cover" />
                <span className="text-sm">{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </Drawer>

      <Drawer open={cartOpen} onClose={() => setCartOpen(false)} title={`Your cart (${count})`}>
        {lines.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-10 text-center">
            <ShoppingBag className="size-10 text-muted-foreground" />
            <p className="font-serif text-lg">Your cart is empty</p>
            <Link href="/shop" onClick={() => setCartOpen(false)} className={btn('primary')}>Browse handmade</Link>
          </div>
        ) : (
          <div className="flex h-full flex-col">
            <ul className="flex-1 divide-y divide-border">
              {lines.map((l) => (
                <li key={l.productId} className="flex gap-4 p-5">
                  <Image src={l.product.image} alt="" width={72} height={88} className="h-22 w-18 rounded-lg object-cover" />
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-sm font-medium">{l.product.name}</p>
                    {l.customization && <p className="text-xs text-muted-foreground">Custom: {l.customization}</p>}
                    <p className="font-serif text-sm font-semibold">{inr(l.product.price * l.qty)}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <button onClick={() => setQty(l.productId, l.qty - 1)} className="size-7 rounded-full border border-input text-sm hover:border-primary" aria-label="Decrease quantity">−</button>
                      <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{l.qty}</span>
                      <button onClick={() => setQty(l.productId, Math.min(l.product.stock, l.qty + 1))} className="size-7 rounded-full border border-input text-sm hover:border-primary disabled:opacity-40" disabled={l.qty >= l.product.stock} aria-label="Increase quantity">+</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 border-t border-border bg-muted/40 p-5">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span className="font-serif text-lg font-semibold tabular-nums">{inr(subtotal)}</span>
              </div>
              <Link href="/cart" onClick={() => setCartOpen(false)} className={btn('outline', 'md', 'w-full')}>View cart</Link>
              <Link href="/checkout" onClick={() => setCartOpen(false)} className={btn('primary', 'md', 'w-full')}>Checkout</Link>
            </div>
          </div>
        )}
      </Drawer>
    </header>
  )
}
