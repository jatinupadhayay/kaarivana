'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, Hand, PackageCheck, ShieldCheck, Truck } from 'lucide-react'
import { categories, team } from '@/lib/data'
import { useKV } from '@/lib/store'
import { btn } from '@/lib/ui'
import { ProductCard } from '@/components/kv/product-card'
import { Rating, SectionHeading, Stitch } from '@/components/kv/primitives'

export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 pb-16 md:px-6 lg:grid-cols-12 lg:items-center lg:pt-16">
      <div className="flex flex-col gap-6 lg:col-span-5">
        <p className="kv-fade-up text-xs font-semibold uppercase tracking-[0.22em] text-primary" style={{ animationDelay: '0.1s' }}>
          Multi-artisan marketplace
        </p>
        <h1 className="kv-fade-up font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-balance md:text-6xl md:leading-[1.02] xl:text-7xl" style={{ animationDelay: '0.2s' }}>
          Every piece carries the name of the hands that made it.
        </h1>
        <Stitch className="kv-draw w-24" />
        <p className="kv-fade-up max-w-md text-base leading-relaxed text-muted-foreground md:text-lg" style={{ animationDelay: '0.35s' }}>
          Shop ready-made crafts from verified Indian artisans — or describe what you dream of and let the right artist make it for you.
        </p>
        <div className="kv-fade-up flex flex-wrap gap-3" style={{ animationDelay: '0.5s' }}>
          <Link href="/shop" className={btn('primary', 'lg')}>
            Shop ready-made <ArrowRight />
          </Link>
          <Link href="/custom" className={btn('outline', 'lg')}>
            Commission a custom piece
          </Link>
        </div>
        <div className="kv-fade-up flex items-center gap-4 pt-2" style={{ animationDelay: '0.65s' }}>
          <div className="flex -space-x-3">
            {['/images/artisan-1.png', '/images/artisan-2.png', '/images/artisan-3.png', '/images/artisan-4.png'].map((src) => (
              <Image key={src} src={src} alt="" width={40} height={40} className="size-10 rounded-full border-2 border-background object-cover" />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">Artisans from Bhuj, Khurja, Madhubani & Bastar</p>
        </div>
      </div>
      <div className="relative lg:col-span-7">
        <div className="kv-fade-up relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-muted" style={{ animationDelay: '0.3s' }}>
          <Image src="/images/hero.png" alt="An artisan's hands painting a terracotta pot in a sunlit workshop" fill priority sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
        </div>
        <div className="kv-fade-up absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-border bg-card p-3 pr-5 shadow-lg md:left-8" style={{ animationDelay: '0.8s' }}>
          <Image src="/images/artisan-2.png" alt="" width={48} height={48} className="size-12 rounded-xl object-cover" />
          <div>
            <p className="text-xs text-muted-foreground">Now making</p>
            <p className="text-sm font-semibold">Molela vases · Ramesh, Khurja</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function CategoryRail() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6" aria-labelledby="cat-heading">
      <SectionHeading eyebrow="Explore by craft" title="Seven traditions, hundreds of hands" />
      <h2 id="cat-heading" className="sr-only">Categories</h2>
      <div className="mt-10 flex snap-x gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]">
        {categories.map((c, i) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.id}`}
            className="kv-fade-up group relative flex w-56 shrink-0 snap-start flex-col gap-3"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="relative aspect-square overflow-hidden rounded-full bg-muted ring-1 ring-border transition-all duration-500 group-hover:ring-4 group-hover:ring-primary/30">
              <Image src={c.image} alt="" fill sizes="224px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
            </div>
            <div className="text-center">
              <p className="font-serif text-lg font-semibold group-hover:text-primary">{c.name}</p>
              <p className="text-xs text-muted-foreground">{c.blurb}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function FeaturedProducts() {
  const products = useKV((s) => s.products.filter((p) => p.status === 'approved').slice(0, 8))
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <SectionHeading
        eyebrow="Ready to ship"
        title="Made this season"
        action={
          <Link href="/shop" className={btn('ghost', 'md', 'self-start')}>
            View all <ArrowRight />
          </Link>
        }
      />
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}

export function CustomCTA() {
  const steps = ['Describe your idea & offer a price', 'Matching artists review it', 'First artist to accept is locked in', 'Pay, track production, request up to 3 changes']
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <div className="grid overflow-hidden rounded-[2rem] bg-secondary text-secondary-foreground lg:grid-cols-2">
        <div className="relative min-h-72">
          <Image src="/images/custom.png" alt="An artisan's workbench with sketches, swatches and a half-painted nameplate" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-6 p-8 md:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-secondary-foreground/70">Custom commissions</p>
          <h2 className="font-serif text-4xl font-semibold leading-tight text-balance">Can’t find it? Have it made.</h2>
          <ol className="flex flex-col gap-4">
            {steps.map((s, i) => (
              <li key={s} className="flex items-start gap-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-secondary-foreground/40 text-xs font-semibold">{i + 1}</span>
                <span className="pt-0.5 text-sm leading-relaxed text-secondary-foreground/90">{s}</span>
              </li>
            ))}
          </ol>
          <Link href="/custom" className="inline-flex h-12 w-fit items-center gap-2 rounded-full bg-card px-7 text-sm font-medium text-foreground transition hover:scale-[1.02] active:scale-95">
            Start a custom request <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export function ArtistsStrip() {
  const vendors = useKV((s) => s.vendors)
  const featured = useKV((s) => s.featured)
  const list = [...vendors].sort((a, b) => Number(featured.includes(b.id)) - Number(featured.includes(a.id))).slice(0, 4)
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <SectionHeading
        eyebrow="The makers"
        title="Meet the artists"
        action={
          <Link href="/artists" className={btn('ghost', 'md', 'self-start')}>
            All artists <ArrowRight />
          </Link>
        }
      />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((v) => (
          <Link key={v.id} href={`/artists/${v.id}`} className="group flex flex-col gap-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-muted">
              <Image src={v.image} alt={`Portrait of ${v.name}`} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover grayscale-[30%] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              {featured.includes(v.id) && <span className="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium">Featured artist</span>}
            </div>
            <div className="flex flex-col gap-1">
              <p className="flex items-center gap-1.5 font-serif text-lg font-semibold group-hover:text-primary">
                {v.name} <BadgeCheck className="size-4 text-secondary" aria-label="Verified" />
              </p>
              <p className="text-sm text-muted-foreground">
                {v.craft} · {v.location}
              </p>
              <Rating value={v.rating} count={v.reviews} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function Trust() {
  const items = [
    { icon: Hand, title: 'Truly handmade', body: 'Every artisan is verified by our team before they can list.' },
    { icon: ShieldCheck, title: 'Secure payments', body: 'Prepaid or Cash on Delivery for ready-made products.' },
    { icon: Truck, title: 'Tracked shipping', body: 'Pickup and delivery tracking on every order.' },
    { icon: PackageCheck, title: 'Fair cancellations', body: 'Transparent, stage-based refunds for custom work.' },
  ]
  return (
    <section className="border-y border-border bg-muted/50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.title} className="flex items-start gap-4">
            <it.icon className="mt-0.5 size-6 text-primary" />
            <div>
              <p className="font-medium">{it.title}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{it.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function AboutTeam() {
  return (
    <section id="about" className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:px-6 lg:grid-cols-2">
      <div className="flex flex-col gap-5">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">About Kaarivana</p>
        <h2 className="font-serif text-4xl font-semibold leading-tight text-balance">A forest of crafts, kept alive by the people who practise them.</h2>
        <p className="leading-relaxed text-muted-foreground">
          <span className="italic">Kaari</span> means craftsmanship, <span className="italic">vana</span> means forest. We connect buyers directly with weavers, potters, painters and metalsmiths across India — so the
          craft, the credit and a fair price stay with the artisan.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Kaarivana handles discovery, payments, logistics and quality, while artists focus on what they do best.
        </p>
      </div>
      <div id="team" className="flex flex-col gap-5">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Our team</p>
        <ul className="grid grid-cols-3 gap-4">
          {team.map((m) => (
            <li key={m.name} className="flex flex-col gap-3">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
                <Image src={m.image} alt="" fill sizes="200px" className="object-cover" />
              </div>
              <div>
                <p className="text-sm font-semibold">{m.name}</p>
                <p className="text-xs text-muted-foreground">{m.role}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">Team photos and names are placeholders.</p>
      </div>
    </section>
  )
}
