'use client'

import Link from 'next/link'
import { ArrowDown, ArrowRight, BadgeCheck, CircleAlert, CreditCard, PackageCheck, Palette, RotateCcw, Store, Truck } from 'lucide-react'

const flows = [
  {
    id: 'A',
    title: 'Ready-made · cash on delivery',
    description: 'A customer discovers a ready-to-ship craft, places a COD order, and follows its order status.',
    audience: 'Customer',
    icon: PackageCheck,
    steps: [
      { label: 'Browse ready-made pieces', href: '/shop' },
      { label: 'Open a product', href: '/product/p2' },
      { label: 'Review cart & choose COD', href: '/cart' },
      { label: 'Checkout and confirmation', href: '/checkout' },
      { label: 'View order status', href: '/account?tab=orders' },
    ],
  },
  {
    id: 'B',
    title: 'Ready-made · prepaid',
    description: 'The same purchase journey with prepaid selected. Payment is simulated; no charge is made.',
    audience: 'Customer',
    icon: CreditCard,
    steps: [
      { label: 'Browse ready-made pieces', href: '/shop' },
      { label: 'Open a product', href: '/product/p1' },
      { label: 'Review cart', href: '/cart' },
      { label: 'Choose prepaid at checkout', href: '/checkout' },
      { label: 'See confirmation & tracking', href: '/account?tab=orders' },
    ],
  },
  {
    id: 'C',
    title: 'Custom commission · artist accepts',
    description: 'Submit a brief and offer, review matching artists, then follow the accepted commission into production.',
    audience: 'Customer + Artist',
    icon: Palette,
    steps: [
      { label: 'Create a custom request', href: '/custom' },
      { label: 'Review request status', href: '/account?tab=custom' },
      { label: 'Artist reviews matching requests', href: '/vendor/requests' },
      { label: 'Track accepted commission', href: '/account?tab=custom' },
    ],
  },
  {
    id: 'D',
    title: 'Custom commission · no acceptance',
    description: 'Show the no-artist-accepts outcome: the request closes without a charge and the customer can try again with a higher offer.',
    audience: 'Customer + Artist',
    icon: CircleAlert,
    steps: [
      { label: 'Open the custom request form', href: '/custom' },
      { label: 'Open the waiting request and expire its response window', href: '/custom/CR-4120' },
      { label: 'Review matching requests', href: '/vendor/requests' },
      { label: 'Resubmit with revised details', href: '/custom' },
    ],
  },
  {
    id: 'E',
    title: 'Custom commission · change requests',
    description: 'After acceptance, review the change allowance and demonstrate an approved and a declined revision.',
    audience: 'Customer + Artist',
    icon: BadgeCheck,
    steps: [
      { label: 'Open accepted commission', href: '/custom/CR-3391' },
      { label: 'Review production & change history', href: '/account?tab=custom' },
      { label: 'Artist responds to requested changes', href: '/vendor/requests' },
      { label: 'Review final order and delivery', href: '/account?tab=orders' },
    ],
  },
  {
    id: 'F',
    title: 'Delivery · tracking & review',
    description: 'Follow a sample order through shipment details, delivery, and the eligible customer review step.',
    audience: 'Customer',
    icon: Truck,
    steps: [
      { label: 'Track a sample order as a guest', href: '/track' },
      { label: 'Open delivered order details', href: '/account/orders/KV-24817' },
      { label: 'Review the order and artisan', href: '/account/orders/KV-24817' },
      { label: 'Browse the artist profile', href: '/artists/v2' },
    ],
  },
  {
    id: 'G',
    title: 'Artist onboarding · product approval',
    description: 'Walk through an artist application, admin approval, product submission, and the approved listing on the storefront.',
    audience: 'Artist + Admin',
    icon: Store,
    steps: [
      { label: 'Submit an artist application', href: '/vendor/apply' },
      { label: 'Review applications as admin', href: '/admin/vendors' },
      { label: 'Add or manage a product', href: '/vendor/products' },
      { label: 'Approve the product listing', href: '/admin/products' },
      { label: 'Confirm the storefront listing', href: '/shop' },
    ],
  },
  {
    id: 'H',
    title: 'Cancellation · admin review',
    description: 'A customer requests cancellation; admin checks the fee and verified artist expenses before approving or rejecting.',
    audience: 'Customer + Admin',
    icon: RotateCcw,
    steps: [
      { label: 'Open accepted commission & request cancellation', href: '/custom/CR-3391' },
      { label: 'Review deduction breakdown', href: '/admin/cancellations' },
      { label: 'Approve or reject the request', href: '/admin/cancellations' },
      { label: 'Review refund status', href: '/account?tab=custom' },
    ],
  },
]

export function PrototypeFlowGuide() {
  return (
    <div className="bg-background text-foreground">
      <section className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pb-16 pt-10 md:px-6 md:pt-16">
        <header className="flex flex-col gap-5 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Guided demo · A–H</p>
            <h1 className="font-serif text-4xl font-semibold leading-tight text-balance md:text-5xl">Every key journey, in one place.</h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">Choose a walkthrough, then follow its links through the customer, artist, and admin areas. These are interactive prototype screens with simulated data and actions—not a live commerce system.</p>
          </div>
          <Link href="/" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border px-5 text-sm font-medium transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Back to marketplace <ArrowRight className="size-4" />
          </Link>
        </header>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground" aria-label="Prototype status">
          <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-primary" /> 8 guided journeys</span>
          <span>Customer · Artist · Admin</span>
          <span>Payments and refunds are simulated</span>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {flows.map((flow) => {
            const Icon = flow.icon
            return (
              <article key={flow.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
                <div className="flex items-start gap-4 p-5 pb-4 md:p-6 md:pb-5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-primary" aria-hidden="true"><Icon className="size-5" /></span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold tracking-widest text-primary">FLOW {flow.id}</span>
                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{flow.audience}</span>
                    </div>
                    <h2 className="font-serif text-xl font-semibold leading-snug text-balance">{flow.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{flow.description}</p>
                  </div>
                </div>
                <ol className="flex flex-col gap-1 border-t border-border px-5 py-4 md:px-6">
                  {flow.steps.map((step, index) => (
                    <li key={`${flow.id}-${step.label}`}>
                      <Link href={step.href} className="group flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 text-sm transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border font-mono text-[11px] text-muted-foreground">{index + 1}</span>
                        <span className="flex-1">{step.label}</span>
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ol>
                <div className="mt-auto flex items-center gap-2 border-t border-border bg-muted/40 px-6 py-3 text-xs leading-relaxed text-muted-foreground">
                  <ArrowDown className="size-3.5 shrink-0" aria-hidden="true" /> Follow the steps in order; some actions are intentionally demo-only.
                </div>
              </article>
            )
          })}
        </div>

        <aside className="flex flex-col gap-2 rounded-2xl border border-primary/20 bg-primary/5 p-5 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <p className="font-medium">A walkthrough is a route guide, not an automated script.</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Use the linked screens to interact with the demo. Sample records and role actions may be simulated, and no real payment, shipping, or refund is initiated.</p>
          </div>
          <Link href="/vendor" className="inline-flex h-10 shrink-0 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">Open artist portal <ArrowRight className="size-4" /></Link>
        </aside>
      </section>
    </div>
  )
}
