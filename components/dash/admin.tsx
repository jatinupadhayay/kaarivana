'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { BadgeIndianRupee, Ban, ClipboardList, LayoutDashboard, MessageSquareText, Package, RefreshCcw, Search, Sparkles, Store, Tag, Users } from 'lucide-react'
import { CUSTOM_STAGES, getCategory, getCustomerPrice, READY_STAGES, type Product } from '@/lib/data'
import { useKV } from '@/lib/store'
import { btn, inr } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { Badge, DemoTag, Field, Modal, StatusBadge, Tabs } from '@/components/kv/primitives'
import { DashShell, PageTitle, Stat, Table } from '@/components/dash/shell'
import { CouponManagement } from '@/components/dash/coupons'

const cell = 'px-4 py-3'

function Overview() {
  const s = useKV()
  const gmv = s.orders.filter((o) => !o.cancelled).reduce((a, o) => a + o.total, 0)
  const queues = [
    { label: 'Vendor applications', n: s.applications.filter((a) => a.status === 'pending').length, href: '/admin/vendors' },
    { label: 'Products to approve', n: s.products.filter((p) => p.status === 'pending').length, href: '/admin/products' },
    { label: 'Price revisions', n: s.priceRevisions.filter((p) => p.status === 'pending' || p.status === 'artist-countered').length, href: '/admin/pricing' },
    { label: 'Cancellations', n: s.cancellations.filter((c) => c.status === 'pending').length, href: '/admin/cancellations' },
    { label: 'Refunds to initiate', n: s.cancellations.filter((c) => c.refundStatus === 'awaiting').length, href: '/admin/cancellations' },
  ]
  return (
    <>
      <PageTitle title="Admin overview" body="Everything that needs a decision, in one place." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Gross order value" value={inr(gmv)} hint="Simulated data" />
        <Stat label="Orders" value={s.orders.length} />
        <Stat label="Approved artists" value={s.vendors.length} />
        <Stat label="Open custom requests" value={s.requests.filter((r) => r.status === 'open').length} />
      </div>
      <h2 className="mb-3 mt-10 font-serif text-xl font-semibold">Action queues</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {queues.map((q) => (
          <li key={q.label}>
            <Link href={q.href} className={cn('flex h-full flex-col gap-2 rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md', q.n ? 'border-primary/30 bg-primary/5' : 'border-border bg-card')}>
              <span className="font-serif text-3xl font-semibold tabular-nums">{q.n}</span>
              <span className="text-sm text-muted-foreground">{q.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

function Vendors() {
  const s = useKV()
  const [tab, setTab] = useState<'pending' | 'all'>('pending')
  const [terms, setTerms] = useState<Record<string, string>>({})
  return (
    <>
      <PageTitle title="Vendors" body="Approve or reject applications. Only approved artists can sign in and sell." />
      <Tabs className="mb-6" value={tab} onChange={setTab} tabs={[{ value: 'pending', label: 'Applications', count: s.applications.filter((a) => a.status === 'pending').length }, { value: 'all', label: 'Approved artists', count: s.vendors.length }]} />
      {tab === 'pending' ? (
        <Table head={['Applicant', 'Craft', 'Location', 'Categories', 'Submitted', 'Status', '']} empty={!s.applications.length}>
          {s.applications.map((a) => (
            <tr key={a.id}>
              <td className={cell}><p className="font-medium">{a.name}</p><p className="text-xs text-muted-foreground">{a.owner} · {a.email}</p></td>
              <td className={cell}>{a.craft}</td>
              <td className={cell}>{a.location}</td>
              <td className={cell}>{a.categories.map((c) => getCategory(c)?.name).join(', ')}</td>
              <td className={cell}>{a.submittedAt}</td>
              <td className={cell}><StatusBadge status={a.status} /></td>
              <td className={cn(cell, 'min-w-64')}>
                {a.status === 'pending' ? <div className="flex flex-col gap-2">
                  <label className="sr-only" htmlFor={`application-terms-${a.id}`}>Terms or message for {a.name}</label>
                  <textarea id={`application-terms-${a.id}`} value={terms[a.id] ?? ''} onChange={(event) => setTerms((current) => ({ ...current, [a.id]: event.target.value.slice(0, 500) }))} maxLength={500} rows={2} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Optional terms or message for this applicant" />
                  <div className="flex justify-end gap-1"><button onClick={() => s.decideApplication(a.id, 'approved', terms[a.id])} className={btn('success', 'sm')}>Approve with terms</button><button onClick={() => s.decideApplication(a.id, 'rejected', terms[a.id])} className={btn('danger', 'sm')}>Reject with terms</button></div>
                </div> : a.adminTerms && <p className="max-w-64 text-xs text-muted-foreground">Admin terms: {a.adminTerms}</p>}
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <Table head={['Artist', 'Craft', 'Location', 'Rating', 'Products']}>
          {s.vendors.map((v) => (
            <tr key={v.id}>
              <td className={cell}><div className="flex items-center gap-3"><Image src={v.image} alt="" width={32} height={32} className="size-8 rounded-full object-cover" /><span className="font-medium">{v.name}</span></div></td>
              <td className={cell}>{v.craft}</td>
              <td className={cell}>{v.location}</td>
              <td className={cell}>{v.rating.toFixed(1)}</td>
              <td className={cell}>{s.products.filter((p) => p.vendorId === v.id).length}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  )
}

function Products() {
  const s = useKV()
  const [tab, setTab] = useState<'pending' | 'all'>('pending')
  const [reviewProduct, setReviewProduct] = useState<Product | null>(null)
  const [customerPrice, setCustomerPrice] = useState('')
  const [compareAtPrice, setCompareAtPrice] = useState('')
  const [priceError, setPriceError] = useState('')
  const list = s.products.filter((p) => (tab === 'pending' ? p.status === 'pending' : true))
  return (
    <>
      <PageTitle title="Products" body="New listings stay hidden from customers until approved." />
      <Tabs className="mb-6" value={tab} onChange={setTab} tabs={[{ value: 'pending', label: 'Awaiting approval', count: s.products.filter((p) => p.status === 'pending').length }, { value: 'all', label: 'All products' }]} />
      <Table head={['Product', 'Artist', 'Category', 'Artist cost', 'Customer price', 'Stock', 'Status', '']} empty={!list.length}>
        {list.map((p) => (
          <tr key={p.id}>
            <td className={cell}><div className="flex items-center gap-3"><Image src={p.image} alt="" width={40} height={40} className="size-10 rounded-lg object-cover" unoptimized={p.image.startsWith('data:')} /><span className="font-medium">{p.name}</span></div></td>
            <td className={cell}>{s.vendors.find((v) => v.id === p.vendorId)?.name}</td>
            <td className={cell}>{getCategory(p.categoryId)?.name}</td>
            <td className={cn(cell, 'tabular-nums')}>{inr(p.price)}</td>
            <td className={cn(cell, 'tabular-nums')}>{p.customerPrice ? inr(getCustomerPrice(p)) : 'Set on approval'}{p.compareAtPrice && p.customerPrice && <span className="block text-xs text-muted-foreground line-through">{inr(p.compareAtPrice)}</span>}</td>
            <td className={cell}>{p.stock}</td>
            <td className={cell}><StatusBadge status={p.status} /></td>
            <td className={cn(cell, 'text-right')}>{p.status === 'pending' && <div className="flex justify-end gap-1"><button onClick={() => { setReviewProduct(p); setCustomerPrice(String(getCustomerPrice(p))); setCompareAtPrice(''); setPriceError('') }} className={btn('success', 'sm')}>Set price & approve</button><button onClick={() => s.decideProduct(p.id, 'rejected')} className={btn('danger', 'sm')}>Reject</button></div>}</td>
          </tr>
        ))}
      </Table>
      <Modal open={!!reviewProduct} onClose={() => setReviewProduct(null)} title="Approve product listing" footer={<><button onClick={() => setReviewProduct(null)} className={btn('ghost')}>Cancel</button><button onClick={() => {
        if (!reviewProduct) return
        const retail = Number(customerPrice)
        const compare = compareAtPrice ? Number(compareAtPrice) : undefined
        if (!Number.isSafeInteger(retail) || retail <= 0 || retail > 5000000) return setPriceError('Enter a customer selling price from ₹1 to ₹50,00,000.')
        if (compare !== undefined && (!Number.isSafeInteger(compare) || compare <= retail)) return setPriceError('The crossed-out price must be a valid amount higher than the selling price.')
        if (!s.decideProduct(reviewProduct.id, 'approved', retail, compare)) return setPriceError('Could not approve this listing. Check the prices and try again.')
        setReviewProduct(null)
      }} className={btn('primary')}>Approve listing</button></>}>
        {reviewProduct && <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">Artist purchase price: <span className="font-semibold text-foreground">{inr(reviewProduct.price)}</span>. Set Kaarivana&apos;s customer-facing price separately.</p>
          <Field label="Customer selling price (₹)" htmlFor="customer-selling-price"><input id="customer-selling-price" inputMode="numeric" value={customerPrice} onChange={(event) => setCustomerPrice(event.target.value.replace(/\D/g, ''))} className="h-11 w-full rounded-lg border border-input bg-background px-3" /></Field>
          <Field label="Optional crossed-out price (₹)" htmlFor="compare-at-price" hint="For example, show ₹499 crossed out beside a ₹399 selling price."><input id="compare-at-price" inputMode="numeric" value={compareAtPrice} onChange={(event) => setCompareAtPrice(event.target.value.replace(/\D/g, ''))} className="h-11 w-full rounded-lg border border-input bg-background px-3" /></Field>
          {priceError && <p role="alert" className="text-sm text-destructive">{priceError}</p>}
        </div>}
      </Modal>
    </>
  )
}

function Pricing() {
  const s = useKV()
  const [counterPrices, setCounterPrices] = useState<Record<string, string>>({})
  const [terms, setTerms] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState('')
  return (
    <>
      <PageTitle title="Price revisions" body="Negotiate the artist’s purchase price. Approved customer selling prices remain independently set by Kaarivana." />
      {feedback && <p role="status" className="mb-3 text-sm text-muted-foreground">{feedback}</p>}
      <Table head={['Product', 'Current artist price', 'Artist request', 'Change', 'Reason / terms', 'Status', 'Admin decision']} empty={!s.priceRevisions.length}>
        {s.priceRevisions.map((r) => {
          const p = s.products.find((x) => x.id === r.productId)
          const pct = Math.round(((r.newPrice - r.oldPrice) / r.oldPrice) * 100)
          return (
            <tr key={r.id}>
              <td className={cell}>
                {p ? (
                  <div className="flex min-w-48 items-center gap-3">
                    <Image src={p.image} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-cover" unoptimized={p.image.startsWith('data:')} />
                    <span className="font-medium">{p.name}</span>
                  </div>
                ) : (
                  <span className="text-muted-foreground">Product unavailable</span>
                )}
              </td>
              <td className={cn(cell, 'tabular-nums')}>{inr(r.oldPrice)}</td>
              <td className={cn(cell, 'tabular-nums font-medium')}>{inr(r.newPrice)}</td>
              <td className={cell}><Badge tone={pct > 0 ? 'warning' : 'info'}>{pct > 0 ? '+' : ''}{pct}%</Badge></td>
              <td className={cn(cell, 'text-muted-foreground')}>{r.note}</td>
              <td className={cell}><StatusBadge status={r.status} /></td>
              <td className={cn(cell, 'min-w-64')}>
                {r.adminCounterPrice && <p className="mb-1 text-xs">Admin proposal: {inr(r.adminCounterPrice)}{r.adminTerms ? ` · ${r.adminTerms}` : ''}</p>}
                {r.artistCounterPrice && <p className="mb-1 text-xs font-medium">Artist counter: {inr(r.artistCounterPrice)}</p>}
                {['pending', 'artist-countered'].includes(r.status) ? <div className="flex flex-col gap-2">
                  <label className="sr-only" htmlFor={`counter-price-${r.id}`}>Counter price for {p?.name}</label>
                  <input id={`counter-price-${r.id}`} inputMode="numeric" value={counterPrices[r.id] ?? (r.status === 'artist-countered' ? String(r.artistCounterPrice ?? '') : '')} onChange={(event) => setCounterPrices((current) => ({ ...current, [r.id]: event.target.value.replace(/\D/g, '') }))} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm" placeholder="Your artist purchase price" />
                  <label className="sr-only" htmlFor={`counter-terms-${r.id}`}>Terms for {p?.name}</label>
                  <textarea id={`counter-terms-${r.id}`} value={terms[r.id] ?? r.adminTerms ?? ''} onChange={(event) => setTerms((current) => ({ ...current, [r.id]: event.target.value.slice(0, 500) }))} maxLength={500} rows={2} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Optional terms for the artist" />
                  <div className="flex flex-wrap justify-end gap-1">
                    <button onClick={() => { const value = Number(counterPrices[r.id] ?? (r.status === 'artist-countered' ? r.artistCounterPrice : '')); if (!Number.isSafeInteger(value) || value < 1) return setFeedback('Enter a valid positive rupee amount before sending a counter.'); s.counterPriceRevision(r.id, value, terms[r.id] ?? r.adminTerms ?? ''); setFeedback('Kaarivana counter sent to artist for confirmation.') }} className={btn('outline', 'sm')}>Send counter</button>
                    <button onClick={() => s.decidePriceRevision(r.id, 'approved')} className={btn('success', 'sm')}>{r.status === 'artist-countered' ? 'Accept artist counter' : 'Accept request'}</button>
                    <button onClick={() => s.decidePriceRevision(r.id, 'rejected')} className={btn('danger', 'sm')}>Reject</button>
                  </div>
                </div> : r.status === 'admin-countered' ? <span className="text-xs text-muted-foreground">Awaiting artist confirmation or counter-offer</span> : null}
              </td>
            </tr>
          )
        })}
      </Table>
    </>
  )
}

function Orders() {
  const s = useKV()
  const [tab, setTab] = useState<'ready' | 'custom'>('ready')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const list = s.orders.filter((o) => {
    const matchesKind = o.kind === tab
    const matchesQuery = `${o.id} ${o.items.map((item) => item.name).join(' ')} ${o.mobile} ${s.vendors.find((v) => v.id === o.vendorId)?.name ?? ''}`.toLowerCase().includes(query.toLowerCase())
    const stages = o.kind === 'ready' ? READY_STAGES : CUSTOM_STAGES
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'cancelled' ? o.cancelled : !o.cancelled && stages[o.stage]?.toLowerCase() === statusFilter)
    return matchesKind && matchesQuery && matchesStatus
  })
  return (
    <>
      <PageTitle title="Orders" body="Search every order, monitor the shipment placeholder and advance the demo status when verified." />
      <Tabs className="mb-6" value={tab} onChange={(value) => { setTab(value); setStatusFilter('all'); setQuery('') }} tabs={[{ value: 'ready', label: 'Ready-made', count: s.orders.filter((o) => o.kind === 'ready').length }, { value: 'custom', label: 'Custom', count: s.orders.filter((o) => o.kind === 'custom').length }]} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3">
          <Search aria-hidden="true" className="size-4 text-muted-foreground" />
          <span className="sr-only">Search orders</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Order ID, item, artist or mobile" className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm">
          <span className="text-muted-foreground">Status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-11 bg-transparent font-medium outline-none" aria-label="Filter orders by status">
            <option value="all">All</option>
            {(tab === 'ready' ? READY_STAGES : CUSTOM_STAGES).map((stage) => <option key={stage} value={stage.toLowerCase()}>{stage}</option>)}
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>
      <Table head={['Order', 'Item', 'Artist', 'Customer mobile', 'Payment', 'Total', 'Status / action']} empty={!list.length}>
        {list.map((o) => {
          const stages = o.kind === 'ready' ? READY_STAGES : CUSTOM_STAGES
          const request = o.customRequestId ? s.requests.find((r) => r.id === o.customRequestId) : undefined
          const canAdvance = !o.cancelled && o.stage < stages.length - 1
          return (
            <tr key={o.id}>
              <td className={cn(cell, 'font-mono')}>{o.id}</td>
              <td className={cell}>
                <div className="flex min-w-48 items-center gap-3">
                  <Image src={o.items[0].image} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-cover" unoptimized={o.items[0].image.startsWith('data:')} />
                  <div>
                    <span className="font-medium">{o.items[0].name}</span>
                    {o.trackingId && <p className="mt-1 text-xs text-muted-foreground">Tracking: {o.trackingId}</p>}
                  </div>
                </div>
              </td>
              <td className={cell}>{s.vendors.find((v) => v.id === o.vendorId)?.name ?? '—'}{request && <p className="mt-1 text-xs text-muted-foreground">{request.responses.length} artist response(s) · {request.artistId ? 'locked to one artist' : 'not yet accepted'}</p>}</td>
              <td className={cell}>+91 {o.mobile}</td>
              <td className={cell}><Badge>{o.payment === 'cod' ? 'COD' : 'Prepaid'}</Badge></td>
              <td className={cn(cell, 'tabular-nums')}>{inr(o.total)}</td>
              <td className={cell}>{o.cancelled ? <Badge tone="danger">Cancelled</Badge> : <div className="flex min-w-36 flex-col items-start gap-2"><Badge tone="brand">{stages[o.stage]}</Badge>{canAdvance && <button type="button" onClick={() => s.advanceOrder(o.id)} className={btn('outline', 'sm')}>Advance status</button>}</div>}</td>
            </tr>
          )
        })}
      </Table>
    </>
  )
}

function Custom() {
  const s = useKV()
  return (
    <>
      <PageTitle title="Custom requests" body="Monitor matching, locking and change usage." />
      <Table head={['Request', 'Category', 'Offer', 'Responses', 'Locked to', 'Changes', 'Status']} empty={!s.requests.length}>
        {s.requests.map((r) => (
          <tr key={r.id}>
            <td className={cell}><Link href={`/custom/${r.id}`} className="font-medium hover:text-primary">{r.title}</Link><p className="font-mono text-xs text-muted-foreground">{r.id}</p></td>
            <td className={cell}>{getCategory(r.categoryId)?.name}</td>
            <td className={cn(cell, 'tabular-nums')}>{inr(r.offeredPrice)}</td>
            <td className={cell}>{r.responses.length}</td>
            <td className={cell}>{s.vendors.find((v) => v.id === r.artistId)?.name ?? '—'}</td>
            <td className={cell}>{r.changes.length}/3</td>
            <td className={cell}>{r.status === 'cancelled' ? <StatusBadge status="cancelled" label={r.cancelReason === 'pricing' ? 'Cancelled · pricing' : 'Cancelled · no acceptance'} /> : <Badge tone="brand">{CUSTOM_STAGES[r.stage]}</Badge>}</td>
          </tr>
        ))}
      </Table>
    </>
  )
}

const scenarioLabel = { 'pre-production': 'Before production', 'in-progress': 'Production in progress', completed: 'Work completed', 'ready-return': 'Ready-made return' }

function Cancellations() {
  const s = useKV()
  return (
    <>
      <PageTitle title="Cancellations & refunds" body="Admin approves every cancellation. Refunds are initiated manually after verification." action={<DemoTag>Fee rate 5% · placeholder</DemoTag>} />
      {s.cancellations.length === 0 ? <p className="text-sm text-muted-foreground">No cancellation requests.</p> : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {s.cancellations.map((c) => (
            <li key={c.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm">{c.orderId}</span>
                <Badge tone="info">{scenarioLabel[c.scenario]}</Badge>
                <Badge>{c.payment === 'cod' ? 'COD' : 'Prepaid'}</Badge>
                <span className="ml-auto"><StatusBadge status={c.status} /></span>
              </div>
              <p className="text-sm text-muted-foreground">“{c.reason}”</p>
              <dl className="flex flex-col gap-1 rounded-xl bg-muted/60 p-4 text-sm">
                <div className="flex justify-between"><dt>Order total</dt><dd className="tabular-nums">{inr(c.orderTotal)}</dd></div>
                <div className="flex justify-between"><dt>{c.scenario === 'completed' ? 'Charge (100%)' : 'Cancellation fee'}</dt><dd className="tabular-nums">− {inr(c.fee)}</dd></div>
                {c.scenario === 'in-progress' && <div className="flex justify-between"><dt>Approved artist expenses</dt><dd className="tabular-nums">− {inr(c.artistExpense)}</dd></div>}
                {c.scenario === 'ready-return' && <div className="flex justify-between"><dt>Return shipping</dt><dd>Borne by Kaarivana</dd></div>}
                <div className="flex justify-between border-t border-border pt-2 font-semibold"><dt>Refund due</dt><dd className="tabular-nums">{c.payment === 'cod' && c.scenario === 'ready-return' ? 'n/a (COD)' : inr(c.refund)}</dd></div>
              </dl>
              <div className="flex flex-wrap items-center gap-2">
                {c.status === 'pending' && <><button onClick={() => s.decideCancellation(c.id, 'approved')} className={btn('success', 'sm')}>Approve</button><button onClick={() => s.decideCancellation(c.id, 'rejected')} className={btn('danger', 'sm')}>Reject</button></>}
                {c.refundStatus === 'awaiting' && c.status === 'approved' && <button onClick={() => { s.initiateRefund(c.id); s.toast({ title: 'Refund initiated (simulated)', body: inr(c.refund), tone: 'success' }) }} className={btn('primary', 'sm')}><RefreshCcw /> Initiate refund</button>}
                {c.refundStatus === 'awaiting' && c.status === 'pending' && <Badge tone="warning">Approve cancellation before refund</Badge>}
                {c.refundStatus === 'initiated' && <Badge tone="success">Refund initiated</Badge>}
                {c.refundStatus === 'not-applicable' && c.status !== 'pending' && <Badge>No refund applicable</Badge>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function Payouts() {
  const s = useKV()
  return (
    <>
      <PageTitle title="Vendor payouts" body="Payout schedule and method are placeholders pending final policy." />
      <Table head={['Payout', 'Artist', 'Period', 'Orders', 'Amount', 'Status', '']} empty={!s.payouts.length}>
        {s.payouts.map((p) => (
          <tr key={p.id}>
            <td className={cn(cell, 'font-mono')}>{p.id}</td>
            <td className={cell}>{s.vendors.find((v) => v.id === p.vendorId)?.name}</td>
            <td className={cell}>{p.period}</td>
            <td className={cell}>{p.orders}</td>
            <td className={cn(cell, 'tabular-nums font-medium')}>{inr(p.amount)}</td>
            <td className={cell}><StatusBadge status={p.status} /></td>
            <td className={cn(cell, 'text-right')}>
              <div className="flex justify-end gap-1">
                {p.status !== 'paid' && <button onClick={() => s.setPayout(p.id, 'paid')} className={btn('success', 'sm')}>Mark paid</button>}
                {p.status === 'scheduled' && <button onClick={() => s.setPayout(p.id, 'on-hold')} className={btn('outline', 'sm')}>Hold</button>}
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </>
  )
}

function Reviews() {
  const s = useKV()
  return (
    <>
      <PageTitle title="Reviews" body="Only verified, delivered buyers can review. Moderate inappropriate content." />
      <Table head={['Product', 'Rating', 'Review', 'Author', 'Status', '']} empty={!s.reviews.length}>
        {s.reviews.map((r) => (
          <tr key={r.id}>
            <td className={cn(cell, 'font-medium')}>{s.products.find((p) => p.id === r.productId)?.name}</td>
            <td className={cell}>{'★'.repeat(r.rating)}<span className="sr-only">{r.rating} stars</span></td>
            <td className={cn(cell, 'max-w-xs text-muted-foreground')}>{r.text || '—'}</td>
            <td className={cell}>{r.author}<Badge tone="success" className="ml-2">Verified</Badge></td>
            <td className={cell}><StatusBadge status={r.status} /></td>
            <td className={cn(cell, 'text-right')}><button onClick={() => s.setReviewStatus(r.id, r.status === 'published' ? 'hidden' : 'published')} className={btn(r.status === 'published' ? 'danger' : 'outline', 'sm')}>{r.status === 'published' ? <><Ban /> Hide</> : 'Publish'}</button></td>
          </tr>
        ))}
      </Table>
    </>
  )
}

function Featured() {
  const s = useKV()
  return (
    <>
      <PageTitle title="Featured artists" body="Selected artists appear on the homepage." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {s.vendors.map((v) => {
          const on = s.featured.includes(v.id)
          return (
            <li key={v.id} className={cn('flex flex-col overflow-hidden rounded-2xl border bg-card transition', on ? 'border-primary ring-2 ring-primary/20' : 'border-border')}>
              <div className="relative aspect-[4/3] bg-muted"><Image src={v.image} alt="" fill sizes="25vw" className="object-cover" /></div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="font-medium">{v.name}</p>
                <p className="text-xs text-muted-foreground">{v.craft}</p>
                <button onClick={() => s.toggleFeatured(v.id)} aria-pressed={on} className={btn(on ? 'primary' : 'outline', 'sm', 'mt-auto')}><Sparkles /> {on ? 'Featured' : 'Feature'}</button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Customers() {
  const s = useKV()
  return (
    <>
      <PageTitle title="Customers" body="Basic customer records (demo data)." />
      <Table head={['Name', 'Email', 'Mobile', 'Orders', 'Custom requests']}>
        <tr>
          <td className={cn(cell, 'font-medium')}>{s.customer.name}</td>
          <td className={cell}>{s.customer.email}</td>
          <td className={cell}>+91 {s.customer.phone}</td>
          <td className={cell}>{s.orders.length}</td>
          <td className={cell}>{s.requests.length}</td>
        </tr>
      </Table>
    </>
  )
}

const sections: Record<string, () => React.ReactElement> = { vendors: Vendors, products: Products, pricing: Pricing, coupons: CouponManagement, orders: Orders, custom: Custom, cancellations: Cancellations, payouts: Payouts, reviews: Reviews, featured: Featured, customers: Customers }

export function AdminPanel({ section }: { section?: string }) {
  const s = useKV()
  const Section = (section && sections[section]) || Overview
  return (
    <DashShell
      audience="admin"
      label="Admin"
      nav={[
        { href: '/admin', label: 'Overview', icon: LayoutDashboard },
        { href: '/admin/vendors', label: 'Vendors', icon: Store, count: s.applications.filter((a) => a.status === 'pending').length },
        { href: '/admin/products', label: 'Products', icon: Package, count: s.products.filter((p) => p.status === 'pending').length },
        { href: '/admin/pricing', label: 'Price revisions', icon: Tag, count: s.priceRevisions.filter((p) => p.status === 'pending' || p.status === 'artist-countered').length },
        { href: '/admin/coupons', label: 'Coupons & Offers', icon: Sparkles },
        { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
        { href: '/admin/custom', label: 'Custom requests', icon: MessageSquareText },
        { href: '/admin/cancellations', label: 'Cancellations', icon: RefreshCcw, count: s.cancellations.filter((c) => c.status === 'pending' || c.refundStatus === 'awaiting').length },
        { href: '/admin/payouts', label: 'Payouts', icon: BadgeIndianRupee },
        { href: '/admin/reviews', label: 'Reviews', icon: MessageSquareText },
        { href: '/admin/featured', label: 'Featured artists', icon: Sparkles },
        { href: '/admin/customers', label: 'Customers', icon: Users },
      ]}
    >
      <Section />
    </DashShell>
  )
}
