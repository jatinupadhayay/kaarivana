import Link from 'next/link'
import { Logo } from './logo'

const cols = [
  { title: 'Shop', links: [['/shop', 'Ready-made'], ['/custom', 'Custom orders'], ['/artists', 'Artists'], ['/shop?category=textiles', 'Handloom']] },
  { title: 'Help', links: [['/track', 'Track your order'], ['/account', 'My account'], ['/policies', 'Cancellation & returns'], ['/policies', 'Shipping']] },
  { title: 'Kaarivana', links: [['/#about', 'About us'], ['/#team', 'Our team'], ['/vendor/apply', 'Sell with us'], ['/admin', 'Admin (prototype)']] },
]

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-5 md:px-6">
        <div className="flex flex-col gap-4 md:col-span-2">
          <div className="[&_*]:!text-background [&_span]:!border-background/50">
            <Logo />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-background/70">
            A marketplace where every piece carries the name of the hands that made it. Ready-made crafts and custom commissions from verified Indian artisans.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title} className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-background/60">{c.title}</p>
            {c.links.map(([href, label]) => (
              <Link key={label} href={href} className="text-sm text-background/85 transition hover:text-background hover:underline underline-offset-4">
                {label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="border-t border-background/15">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-background/60 md:px-6">
          © 2026 Kaarivana. UI/UX prototype — payments, shipping (Shiprocket), notifications and authentication are simulated. All names, prices and orders are demo data.
        </p>
      </div>
    </footer>
  )
}
