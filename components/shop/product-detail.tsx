'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { BadgeCheck, Heart, Minus, Plus, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { getCategory, getCustomerPrice } from '@/lib/data'
import { useKV } from '@/lib/store'
import { btn, inputCls, inr } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { ProductCard } from '@/components/kv/product-card'
import { Badge, EmptyState, Rating } from '@/components/kv/primitives'

export function ProductDetail({ id }: { id: string }) {
  const router = useRouter()
  const product = useKV((s) => s.products.find((p) => p.id === id))
  const vendor = useKV((s) => s.vendors.find((v) => v.id === product?.vendorId))
  const related = useKV((s) => s.products.filter((p) => p.id !== id && p.status === 'approved' && (p.categoryId === product?.categoryId || p.vendorId === product?.vendorId)).slice(0, 4))
  const reviews = useKV((s) => s.reviews.filter((r) => r.productId === id && r.status === 'published'))
  const wished = useKV((s) => s.wishlist.includes(id))
  const { addToCart, toggleWishlist, toast } = useKV.getState()
  const [qty, setQty] = useState(1)
  const [custom, setCustom] = useState('')
  const [adding, setAdding] = useState(false)

  if (!product) return <div className="mx-auto max-w-3xl px-6 py-20"><EmptyState title="Product not found" body="It may have been removed by the artist." action={<Link href="/shop" className={btn()}>Back to shop</Link>} /></div>

  const out = product.stock === 0
  const add = (buyNow?: boolean) => {
    setAdding(true)
    setTimeout(() => {
      addToCart(product.id, qty, custom || undefined)
      setAdding(false)
      if (buyNow) router.push('/checkout')
      else toast({ title: 'Added to cart', body: `${qty} × ${product.name}`, tone: 'success' })
    }, 450)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <Link href="/shop" className="hover:text-primary">Shop</Link> <span aria-hidden="true">/</span>{' '}
        <Link href={`/shop?category=${product.categoryId}`} className="hover:text-primary">{getCategory(product.categoryId)?.name}</Link>
      </nav>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-muted">
            <Image src={product.image} alt={product.name} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" unoptimized={product.image.startsWith('data:')} />
          </div>
          {product.video && <video src={product.video} controls preload="metadata" aria-label={`Product video: ${product.name}`} className="max-h-[32rem] w-full rounded-2xl bg-muted" />}
          <div className="grid grid-cols-4 gap-3">
            {[product.image, vendor?.image ?? product.image, product.image, product.image].map((src, i) => (
              <div key={i} className={cn('relative aspect-square overflow-hidden rounded-xl bg-muted', i === 0 && 'ring-2 ring-primary')}>
                <Image src={src} alt="" fill sizes="120px" className="object-cover" unoptimized={src.startsWith('data:')} />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <Link href={`/artists/${vendor?.id}`} className="flex w-fit items-center gap-2 text-sm font-medium text-secondary hover:underline">
              {vendor?.name} <BadgeCheck className="size-4" />
            </Link>
            <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-balance">{product.name}</h1>
            <div className="flex items-center gap-4">
              <Rating value={product.rating} count={product.reviews} size="md" />
              {out ? <Badge tone="danger">Sold out</Badge> : product.stock <= 3 ? <Badge tone="warning">Only {product.stock} left</Badge> : <Badge tone="success">In stock</Badge>}
            </div>
            <p className="flex items-baseline gap-3 font-serif text-3xl font-semibold">{product.compareAtPrice && product.compareAtPrice > getCustomerPrice(product) && <span className="text-lg font-normal text-muted-foreground line-through">{inr(product.compareAtPrice)}</span>}{inr(getCustomerPrice(product))}</p>
            <p className="text-xs text-muted-foreground">Inclusive of all taxes. Price set by Kaarivana with the artist.</p>
          </div>
          <p className="leading-relaxed text-muted-foreground">{product.description}</p>
          <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-5 text-sm">
            <div><dt className="text-muted-foreground">Material</dt><dd className="font-medium">{product.material}</dd></div>
            <div><dt className="text-muted-foreground">Origin</dt><dd className="font-medium">{vendor?.location}</dd></div>
            <div><dt className="text-muted-foreground">Craft</dt><dd className="font-medium">{vendor?.craft}</dd></div>
            <div><dt className="text-muted-foreground">Dispatch</dt><dd className="font-medium">{product.madeToOrder ? '7–10 days (made to order)' : '2–4 days'}</dd></div>
          </dl>

          {product.customizable && (
            <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Sparkles className="size-4" /> Customisation options</p>
              <div className="flex flex-wrap gap-2">
                {product.customOptions.map((o) => <span key={o} className="rounded-full bg-card px-3 py-1 text-xs">{o}</span>)}
              </div>
              <label htmlFor="custom-note" className="sr-only">Your customisation</label>
              <textarea id="custom-note" value={custom} onChange={(e) => setCustom(e.target.value)} rows={2} maxLength={200} placeholder="e.g. Teak frame, inscription “For Amma”" className={inputCls} />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-12 items-center rounded-full border border-input bg-card">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex size-12 items-center justify-center rounded-full hover:text-primary" aria-label="Decrease quantity" disabled={out}><Minus className="size-4" /></button>
              <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="flex size-12 items-center justify-center rounded-full hover:text-primary disabled:opacity-40" aria-label="Increase quantity" disabled={out || qty >= product.stock}><Plus className="size-4" /></button>
            </div>
            <button onClick={() => add()} disabled={out || adding} className={btn('outline', 'lg', 'flex-1')}>
              {adding ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : null}
              {adding ? 'Adding…' : 'Add to cart'}
            </button>
            <button onClick={() => add(true)} disabled={out || adding} className={btn('primary', 'lg', 'flex-1')}>Buy now</button>
            <button onClick={() => toggleWishlist(product.id)} aria-pressed={wished} aria-label="Toggle wishlist" className="flex size-12 items-center justify-center rounded-full border border-input bg-card transition hover:border-primary active:scale-90">
              <Heart className={cn('size-5', wished && 'fill-primary text-primary')} />
            </button>
          </div>
          {out && (
            <p className="text-sm text-muted-foreground">
              Sold out — <Link href="/custom" className="font-medium text-primary underline-offset-4 hover:underline">request a custom version</Link> from this artist.
            </p>
          )}
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2"><Truck className="size-4 text-secondary" /> Cash on Delivery & prepaid available</p>
            <p className="flex items-center gap-2"><ShieldCheck className="size-4 text-secondary" /> Returns accepted — Kaarivana bears return shipping</p>
          </div>
        </div>
      </div>

      <section className="mt-20 grid gap-10 lg:grid-cols-3">
        <div className="flex flex-col gap-4 rounded-2xl bg-muted/60 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">About the artist</p>
          <div className="flex items-center gap-4">
            <Image src={vendor?.image ?? '/placeholder.svg'} alt="" width={64} height={64} className="size-16 rounded-full object-cover" />
            <div>
              <p className="font-serif text-lg font-semibold">{vendor?.name}</p>
              <p className="text-sm text-muted-foreground">{vendor?.location}</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{vendor?.bio}</p>
          <Link href={`/artists/${vendor?.id}`} className={btn('outline', 'sm', 'w-fit')}>Visit store</Link>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-2">
          <h2 className="font-serif text-2xl font-semibold">Reviews from verified buyers</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">No written reviews yet. Reviews can only be left after delivery.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {reviews.map((r) => (
                <li key={r.id} className="flex flex-col gap-1 py-4">
                  <div className="flex items-center gap-3"><Rating value={r.rating} /><span className="text-xs text-muted-foreground">{r.author} · {r.date}</span></div>
                  <p className="text-sm leading-relaxed">{r.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 font-serif text-2xl font-semibold">You may also love</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
