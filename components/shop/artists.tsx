'use client'

import Image from 'next/image'
import Link from 'next/link'
import { BadgeCheck, MapPin } from 'lucide-react'
import { getCategory } from '@/lib/data'
import { useKV } from '@/lib/store'
import { btn } from '@/lib/ui'
import { ProductCard } from '@/components/kv/product-card'
import { EmptyState, Rating, Stitch } from '@/components/kv/primitives'

export function ArtistsList() {
  const vendors = useKV((s) => s.vendors)
  const featured = useKV((s) => s.featured)
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <div className="flex flex-col gap-3 border-b border-border pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">The makers</p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight md:text-5xl">Artists of Kaarivana</h1>
        <p className="max-w-xl text-muted-foreground">Each artist is verified by our team. Visit their store to see their ready-made work, or commission something new.</p>
      </div>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {vendors.map((v) => (
          <Link key={v.id} href={`/artists/${v.id}`} className="group flex gap-5 rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="relative aspect-[3/4] w-32 shrink-0 overflow-hidden rounded-xl bg-muted">
              <Image src={v.image} alt="" fill sizes="128px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="flex flex-col gap-2 py-1">
              {featured.includes(v.id) && <span className="w-fit rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">Featured</span>}
              <p className="flex items-center gap-1.5 font-serif text-xl font-semibold group-hover:text-primary">{v.name} <BadgeCheck className="size-4 text-secondary" aria-label="Verified" /></p>
              <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" /> {v.location}</p>
              <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{v.bio}</p>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <Rating value={v.rating} count={v.reviews} />
                {v.categories.map((c) => <span key={c} className="rounded-full bg-muted px-2 py-0.5 text-[11px]">{getCategory(c)?.name}</span>)}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function ArtistStore({ id }: { id: string }) {
  const vendor = useKV((s) => s.vendors.find((v) => v.id === id))
  const products = useKV((s) => s.products.filter((p) => p.vendorId === id && p.status === 'approved'))
  if (!vendor) return <div className="mx-auto max-w-3xl px-6 py-20"><EmptyState title="Artist not found" body="This store may not be active yet." /></div>
  return (
    <div>
      <section className="border-b border-border bg-muted/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-[220px_1fr] md:px-6">
          <div className="relative aspect-[3/4] w-44 overflow-hidden rounded-2xl bg-muted md:w-full">
            <Image src={vendor.image} alt={`Portrait of ${vendor.name}`} fill sizes="220px" className="object-cover" />
          </div>
          <div className="flex flex-col justify-end gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{vendor.craft}</p>
            <h1 className="flex items-center gap-2 font-serif text-4xl font-semibold tracking-tight md:text-5xl">{vendor.name} <BadgeCheck className="size-7 text-secondary" aria-label="Verified" /></h1>
            <Stitch />
            <p className="max-w-2xl leading-relaxed text-muted-foreground">{vendor.bio}</p>
            <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="size-4" /> {vendor.location}</span>
              <Rating value={vendor.rating} count={vendor.reviews} size="md" />
              <span>On Kaarivana since {vendor.since}</span>
            </div>
            <Link href="/custom" className={btn('primary', 'md', 'w-fit')}>Request a custom piece</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <h2 className="mb-8 font-serif text-2xl font-semibold">Ready-made by {vendor.name.split(' ')[0]} ({products.length})</h2>
        {products.length === 0 ? (
          <EmptyState title="No products live yet" body="New listings appear here once approved by Kaarivana." />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  )
}
