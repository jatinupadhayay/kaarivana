'use client'

import Link from 'next/link'
import { ArrowDownRight, ArrowRight, Check, CircleHelp, Heart, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, Rating, SectionHeading, StatusBadge, Stitch } from '@/components/kv/primitives'

const palette = [
  { name: 'Artisan terracotta', token: '--primary', value: '#A94B2A', usage: 'Primary actions and brand emphasis' },
  { name: 'Leaf green', token: '--secondary', value: '#5C7350', usage: 'Positive states and completed steps' },
  { name: 'Haldi gold', token: '--gold', value: '#B88A3A', usage: 'Ratings, highlights, and caution' },
  { name: 'Warm paper', token: '--background', value: '#FAF6EF', usage: 'The page canvas' },
  { name: 'Ink', token: '--foreground', value: '#33241B', usage: 'Primary text and contrast' },
]

const scale = [
  { token: '4', value: '1rem', width: 'w-4' },
  { token: '6', value: '1.5rem', width: 'w-6' },
  { token: '8', value: '2rem', width: 'w-8' },
  { token: '12', value: '3rem', width: 'w-12' },
  { token: '16', value: '4rem', width: 'w-16' },
]

function Block({ id, number, title, description, children }: { id: string; number: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-border py-12 md:py-16">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-4">
          <span className="pt-1 font-mono text-xs text-primary">{number}</span>
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </div>
      </div>
      {children}
    </section>
  )
}

export function DesignSystemShowcase() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:px-8">
          <Link href="/" className="font-serif text-lg font-semibold tracking-tight" aria-label="Kaarivana home">Kaarivana</Link>
          <nav aria-label="Design system navigation" className="hidden items-center gap-5 text-sm text-muted-foreground sm:flex">
            <a href="#foundations" className="transition hover:text-foreground">Foundations</a>
            <a href="#components" className="transition hover:text-foreground">Components</a>
            <a href="#patterns" className="transition hover:text-foreground">Patterns</a>
          </nav>
          <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
            View marketplace <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <section className="flex flex-col gap-8 py-14 md:py-20">
          <div>
            <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary"><Stitch /> Interface handbook</p>
            <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-tight tracking-tight text-balance md:text-6xl">A living system for things made by hand.</h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">The visual language behind Kaarivana: rooted in artisan craft, built for a clear and welcoming marketplace, and shared across customer, artist, and admin experiences.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="brand">Design tokens</Badge><Badge tone="success">Accessible patterns</Badge><Badge tone="warning">Marketplace UI</Badge>
          </div>
        </section>

        <nav id="foundations" aria-label="Design system sections" className="flex flex-wrap gap-2 border-b border-border pb-6">
          {[['Color', '#color'], ['Type', '#type'], ['Spacing', '#spacing'], ['Components', '#components'], ['Patterns', '#patterns']].map(([label, href]) => <a key={href} href={href} className="rounded-full border border-border bg-card px-4 py-2 text-sm transition hover:bg-muted">{label}</a>)}
        </nav>

        <Block id="color" number="01" title="Color" description="A five-color core palette carries the identity. Semantic tokens keep contrast and meaning consistent across the storefront and operational tools.">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {palette.map((color) => (
              <article key={color.token} className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="h-24" style={{ backgroundColor: color.value }} aria-label={`${color.name} color swatch`} role="img" />
                <div className="p-4">
                  <h3 className="font-medium">{color.name}</h3>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{color.token} · {color.value}</p>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{color.usage}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3 rounded-xl border border-border bg-card p-4 text-sm">
            <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full bg-success" />Success / completed</span>
            <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full bg-gold" />Warning / attention</span>
            <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full bg-destructive" />Destructive / blocked</span>
            <span className="inline-flex items-center gap-2"><span className="size-3 rounded-full bg-primary" />Brand / action</span>
          </div>
        </Block>

        <Block id="type" number="02" title="Typography" description="DM Sans keeps controls, prices, and operational data highly legible. Fraunces adds a quiet editorial character to storytelling and key headings.">
          <div className="grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-border bg-card p-6 md:p-8">
              <p className="font-mono text-xs text-muted-foreground">DISPLAY · FRAUNCES</p>
              <p className="mt-6 font-serif text-4xl font-semibold leading-tight tracking-tight md:text-5xl">Craft that carries a story.</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Use for page titles, editorial moments, and section headings—not dense UI labels.</p>
            </article>
            <article className="rounded-xl border border-border bg-card p-6 md:p-8">
              <p className="font-mono text-xs text-muted-foreground">INTERFACE · DM SANS</p>
              <p className="mt-6 text-2xl font-semibold leading-snug">Made slowly. Kept for years.</p>
              <p className="mt-3 text-sm leading-relaxed">Body copy, navigation, form labels, buttons, product details, and dashboard data stay in DM Sans for practical everyday reading.</p>
              <p className="mt-4 font-mono text-sm text-muted-foreground">₹2,450 <span className="font-sans">· 4.9 stars · Order KV-2048</span></p>
            </article>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['Page title', 'text-4xl / text-6xl'], ['Section title', 'text-2xl / text-3xl'], ['Body', 'text-sm / text-base'], ['Data label', 'font-mono / text-xs']].map(([title, detail]) => <div key={title} className="rounded-lg bg-muted/70 p-4"><p className="text-sm font-medium">{title}</p><p className="mt-1 font-mono text-xs text-muted-foreground">{detail}</p></div>)}
          </div>
        </Block>

        <Block id="spacing" number="03" title="Space & shape" description="A predictable spacing rhythm creates calm, readable layouts. Rounded forms echo handmade objects without making dense tools feel soft or imprecise.">
          <div className="grid gap-6 rounded-xl border border-border bg-card p-5 md:grid-cols-2 md:p-8">
            <div>
              <p className="mb-5 text-sm font-medium">Spacing scale · Tailwind units</p>
              <div className="flex flex-col gap-4">
                {scale.map((item) => <div key={item.token} className="flex items-center gap-4"><span className="w-16 font-mono text-xs text-muted-foreground">{item.token} · {item.value}</span><span className={`${item.width} h-3 rounded-sm bg-primary`} /><span className="text-xs text-muted-foreground">layout rhythm</span></div>)}
              </div>
            </div>
            <div>
              <p className="mb-5 text-sm font-medium">Corner language · shared radius token</p>
              <div className="flex flex-wrap items-end gap-4">
                {[['sm', 'rounded-sm'], ['md', 'rounded-md'], ['lg', 'rounded-lg'], ['xl', 'rounded-xl'], ['2xl', 'rounded-2xl']].map(([label, radius]) => <div key={label} className="flex flex-col items-center gap-2"><span className={`size-14 border-2 border-primary bg-primary/10 ${radius}`} /><span className="font-mono text-xs text-muted-foreground">{label}</span></div>)}
              </div>
              <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Use larger radii for touch-friendly surfaces and cards; keep small controls compact. Layouts are mobile-first, flex-led, and widen progressively.</p>
            </div>
          </div>
        </Block>

        <Block id="components" number="04" title="Components" description="Shared, reusable building blocks keep customer-facing commerce and vendor/admin workflows speaking the same visual language.">
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-xl border border-border bg-card p-5 md:p-7">
              <p className="mb-5 font-mono text-xs text-muted-foreground">ACTIONS</p>
              <div className="flex flex-wrap gap-3">
                <Button><ShoppingBag data-icon="inline-start" />Shop handmade</Button>
                <Button variant="secondary"><Check data-icon="inline-start" />Approve</Button>
                <Button variant="outline">View details</Button>
                <Button variant="ghost"><Heart data-icon="inline-start" />Save</Button>
                <Button variant="destructive">Decline request</Button>
                <Button variant="link">Learn more</Button>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <Button size="sm">Compact</Button><Button size="default">Default</Button><Button size="lg">Large</Button><Button size="icon" aria-label="More information"><CircleHelp /></Button>
              </div>
            </article>
            <article className="rounded-xl border border-border bg-card p-5 md:p-7">
              <p className="mb-5 font-mono text-xs text-muted-foreground">STATUS & TRUST</p>
              <div className="flex flex-wrap gap-2"><StatusBadge status="pending" /><StatusBadge status="approved" /><StatusBadge status="rejected" /><StatusBadge status="in-progress" label="In progress" /><Badge tone="info">Handmade</Badge></div>
              <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-border pt-5"><Rating value={4.9} count={128} size="md" /><Badge tone="success"><Check aria-hidden="true" /> Verified artisan</Badge><span className="font-mono text-xs text-muted-foreground">ORDER KV-2048</span></div>
            </article>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-border bg-card p-5 md:p-7">
              <p className="mb-4 font-mono text-xs text-muted-foreground">FORM FIELD</p>
              <label htmlFor="sample-email" className="text-sm font-medium">Email address</label>
              <input id="sample-email" type="email" placeholder="you@example.com" className="mt-2 min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Used for order updates and commission replies.</p>
            </article>
            <article className="rounded-xl border border-border bg-card p-5 md:p-7">
              <p className="mb-4 font-mono text-xs text-muted-foreground">SURFACE & FEEDBACK</p>
              <div className="rounded-lg border border-border bg-muted/60 p-4"><p className="text-sm font-medium">Order update</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Your handwoven runner is packed and ready to ship.</p></div>
              <div className="mt-4 flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-success/15 text-success"><Check aria-hidden="true" className="size-4" /></span><span className="text-sm">Payment confirmed</span><ArrowDownRight aria-hidden="true" className="ml-auto size-4 text-muted-foreground" /></div>
            </article>
          </div>
        </Block>

        <Block id="patterns" number="05" title="Experience patterns" description="Patterns adapt the same foundations to buying, commissioning, and running an artisan marketplace. Keep every state explicit and every next step clear.">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ['Commerce', 'Show the object first. Pair a clear price with material, dimensions, maker credit, delivery expectations, and one obvious purchase action.'],
              ['Custom work', 'Make the commission journey legible: brief, quote, approval, milestones, delivery. Distinguish customer decisions from artisan updates.'],
              ['Operations', 'Make status, owner, and next action scannable. Use semantic badges and compact tables; never rely on color alone to convey state.'],
            ].map(([title, body]) => <article key={title} className="rounded-xl border border-border bg-card p-5"><h3 className="font-serif text-xl font-semibold">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p></article>)}
          </div>
          <div className="mt-4 rounded-xl border border-border bg-muted/60 p-5 md:p-7">
            <p className="font-mono text-xs text-muted-foreground">ACCESSIBILITY CHECKLIST</p>
            <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {['Visible keyboard focus on every control', 'Labels stay connected to their inputs', 'Status uses text as well as color', 'Reduced-motion preference is respected', 'Touch targets remain comfortably sized', 'Headings follow a logical page hierarchy'].map((item) => <li key={item} className="flex items-start gap-2"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-secondary" />{item}</li>)}
            </ul>
          </div>
        </Block>

        <footer className="flex flex-col gap-4 border-t border-border py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Kaarivana interface system · Shared foundations for every marketplace surface.</p>
          <Link href="/prototype" className="inline-flex items-center gap-2 font-medium text-primary hover:underline">Explore prototype journeys <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </footer>
      </div>
    </main>
  )
}
