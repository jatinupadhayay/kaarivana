'use client'

import { useMemo, useState } from 'react'
import { Check, Eye, Pencil, Plus, Search, Sparkles, ToggleLeft, ToggleRight } from 'lucide-react'
import { categories } from '@/lib/data'
import type { Coupon } from '@/lib/coupons'
import { useKV } from '@/lib/store'
import { btn, inr } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { Badge, DemoTag, Field, Modal } from '@/components/kv/primitives'
import { PageTitle, Table } from '@/components/dash/shell'

const cell = 'px-4 py-3'
type CouponDraft = Omit<Coupon, 'id' | 'redemptions' | 'createdFrom'> & { id?: string }

const emptyDraft = (): CouponDraft => ({
  code: '', name: '', description: '', discountType: 'percentage', discountValue: 10, minimumOrderValue: 0, maximumDiscount: 500,
  startsAt: new Date().toISOString().slice(0, 10), expiresAt: `${new Date().getFullYear()}-12-31`, maximumUsage: undefined, maximumUsagePerCustomer: 1,
  applicableCategories: 'all', applicableOrderType: 'both', customerRestriction: 'all', active: true,
})

function toDraft(coupon: Coupon): CouponDraft {
  const { id, ...rest } = coupon
  return { ...rest, id }
}

function couponState(coupon: Coupon) {
  const today = new Date().toISOString().slice(0, 10)
  if (!coupon.active) return { label: 'Inactive', tone: 'neutral' as const }
  if (today < coupon.startsAt) return { label: 'Scheduled', tone: 'info' as const }
  if (today > coupon.expiresAt) return { label: 'Expired', tone: 'danger' as const }
  if (coupon.maximumUsage !== undefined && coupon.redemptions.length >= coupon.maximumUsage) return { label: 'Limit reached', tone: 'warning' as const }
  return { label: 'Active', tone: 'success' as const }
}

function CouponForm({ initial, onClose }: { initial: CouponDraft; onClose: () => void }) {
  const saveCoupon = useKV((s) => s.saveCoupon)
  const [draft, setDraft] = useState<CouponDraft>(initial)
  const [error, setError] = useState('')
  const set = <K extends keyof CouponDraft>(key: K, value: CouponDraft[K]) => setDraft((current) => ({ ...current, [key]: value }))
  const toggleCategory = (id: string) => {
    const selected = draft.applicableCategories === 'all' ? [] : draft.applicableCategories
    const next = selected.includes(id) ? selected.filter((category) => category !== id) : [...selected, id]
    set('applicableCategories', next.length ? next : 'all')
  }
  const generateCode = () => set('code', `KAARI${Math.random().toString(36).slice(2, 6).toUpperCase()}`)
  const save = () => {
    if (!draft.name.trim() || !draft.code.trim()) return setError('Add a coupon name and code to continue.')
    if (draft.discountType === 'percentage' && !draft.maximumDiscount) return setError('Add a maximum discount cap for percentage coupons.')
    if (draft.customerRestriction === 'specific' && !/^[6-9]\d{9}$/.test(draft.customerMobile ?? '')) return setError('Enter a valid 10-digit Indian mobile number.')
    if (!saveCoupon({ ...draft, code: draft.code.toUpperCase() })) return setError('Check the coupon code, dates, limits and discount values. Coupon codes must be unique.')
    onClose()
  }
  const control = 'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm'
  const numeric = (value: number | undefined) => value === undefined ? '' : String(value)

  return (
    <Modal open onClose={onClose} title={draft.id ? 'Edit coupon' : 'Create a coupon'} wide footer={<><button onClick={onClose} className={btn('ghost')}>Cancel</button><button onClick={save} className={btn('primary')}>{draft.id ? 'Save changes' : 'Create coupon'}</button></>}>
      <div className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Coupon code" htmlFor="coupon-code" hint="3–24 letters or numbers; unique and case-insensitive.">
            <div className="flex gap-2"><input id="coupon-code" value={draft.code} onChange={(event) => set('code', event.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24))} className={cn(control, 'font-mono uppercase')} placeholder="e.g. KARIGAR10" /><button type="button" onClick={generateCode} className={btn('outline', 'sm')} aria-label="Generate coupon code"><Sparkles /></button></div>
          </Field>
          <Field label="Coupon name" htmlFor="coupon-name"><input id="coupon-name" maxLength={80} value={draft.name} onChange={(event) => set('name', event.target.value)} className={control} placeholder="A welcome from our makers" /></Field>
        </div>
        <Field label="Description" htmlFor="coupon-description"><textarea id="coupon-description" rows={2} maxLength={240} value={draft.description} onChange={(event) => set('description', event.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Short description of the offer" /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Discount type" htmlFor="discount-type"><select id="discount-type" value={draft.discountType} onChange={(event) => { const type = event.target.value as Coupon['discountType']; set('discountType', type); if (type === 'fixed') set('maximumDiscount', undefined); else if (!draft.maximumDiscount) set('maximumDiscount', 500) }} className={control}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed amount (₹)</option></select></Field>
          <Field label={draft.discountType === 'percentage' ? 'Discount value (%)' : 'Discount value (₹)'} htmlFor="discount-value"><input id="discount-value" inputMode="numeric" value={draft.discountValue} onChange={(event) => set('discountValue', Number(event.target.value.replace(/\D/g, '')))} className={control} /></Field>
          <Field label="Minimum order (₹)" htmlFor="minimum-order"><input id="minimum-order" inputMode="numeric" value={draft.minimumOrderValue} onChange={(event) => set('minimumOrderValue', Number(event.target.value.replace(/\D/g, '')))} className={control} /></Field>
        </div>
        {draft.discountType === 'percentage' && <Field label="Maximum discount limit (₹)" htmlFor="maximum-discount"><input id="maximum-discount" inputMode="numeric" value={numeric(draft.maximumDiscount)} onChange={(event) => set('maximumDiscount', event.target.value ? Number(event.target.value.replace(/\D/g, '')) : undefined)} className={control} /></Field>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date" htmlFor="starts-at"><input id="starts-at" type="date" value={draft.startsAt} onChange={(event) => set('startsAt', event.target.value)} className={control} /></Field>
          <Field label="Expiry date" htmlFor="expires-at"><input id="expires-at" type="date" value={draft.expiresAt} onChange={(event) => set('expiresAt', event.target.value)} className={control} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Maximum total usage" htmlFor="maximum-usage" hint="Leave blank for unlimited redemptions."><input id="maximum-usage" inputMode="numeric" value={numeric(draft.maximumUsage)} onChange={(event) => set('maximumUsage', event.target.value ? Number(event.target.value.replace(/\D/g, '')) : undefined)} className={control} placeholder="Unlimited" /></Field>
          <Field label="Usage per customer" htmlFor="maximum-customer-usage" hint="Leave blank for unlimited usage per customer."><input id="maximum-customer-usage" inputMode="numeric" value={numeric(draft.maximumUsagePerCustomer)} onChange={(event) => set('maximumUsagePerCustomer', event.target.value ? Number(event.target.value.replace(/\D/g, '')) : undefined)} className={control} placeholder="Unlimited" /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Applicable order type" htmlFor="coupon-order-type"><select id="coupon-order-type" value={draft.applicableOrderType} onChange={(event) => set('applicableOrderType', event.target.value as Coupon['applicableOrderType'])} className={control}><option value="both">Ready-made and custom</option><option value="ready">Ready-made only</option><option value="custom">Custom orders only</option></select></Field>
          <Field label="Customer eligibility" htmlFor="customer-restriction"><select id="customer-restriction" value={draft.customerRestriction} onChange={(event) => set('customerRestriction', event.target.value as Coupon['customerRestriction'])} className={control}><option value="all">All customers</option><option value="specific">Specific customer</option></select></Field>
        </div>
        {draft.customerRestriction === 'specific' && <Field label="Customer mobile number" htmlFor="customer-mobile" hint="Indian mobile number, no country prefix."><input id="customer-mobile" inputMode="numeric" maxLength={10} value={draft.customerMobile ?? ''} onChange={(event) => set('customerMobile', event.target.value.replace(/\D/g, ''))} className={control} placeholder="9876543210" /></Field>}
        <fieldset className="flex flex-col gap-3 rounded-xl border border-border p-4">
          <legend className="px-1 text-sm font-medium">Applicable products / categories</legend>
          <label className="flex items-center gap-2 text-sm"><input type="radio" checked={draft.applicableCategories === 'all'} onChange={() => set('applicableCategories', 'all')} className="accent-primary" /> All products</label>
          <label className="flex items-center gap-2 text-sm"><input type="radio" checked={draft.applicableCategories !== 'all'} onChange={() => set('applicableCategories', ['textiles'])} className="accent-primary" /> Selected categories</label>
          {draft.applicableCategories !== 'all' && <div className="grid gap-2 sm:grid-cols-2">{categories.map((category) => <label key={category.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.applicableCategories !== 'all' && draft.applicableCategories.includes(category.id)} onChange={() => toggleCategory(category.id)} className="size-4 accent-primary" />{category.name}</label>)}</div>}
        </fieldset>
        <label className="flex items-center gap-3 rounded-xl border border-border p-4 text-sm"><input type="checkbox" checked={draft.active} onChange={(event) => set('active', event.target.checked)} className="size-4 accent-primary" />Enable coupon immediately</label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
    </Modal>
  )
}

function CouponDetails({ coupon, onClose }: { coupon: Coupon; onClose: () => void }) {
  const status = couponState(coupon)
  const categoryNames = coupon.applicableCategories === 'all' ? 'All products' : coupon.applicableCategories.map((id) => categories.find((category) => category.id === id)?.name ?? id).join(', ')
  return (
    <Modal open onClose={onClose} title={`${coupon.code} · ${coupon.name}`} wide>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2"><Badge tone={status.tone}>{status.label}</Badge><DemoTag>{coupon.createdFrom} offer</DemoTag><span className="ml-auto font-mono text-xs text-muted-foreground">{coupon.id}</span></div>
        <p className="text-sm text-muted-foreground">{coupon.description || 'No description provided.'}</p>
        <dl className="grid gap-3 rounded-xl bg-muted/50 p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-muted-foreground">Discount</dt><dd className="font-medium">{coupon.discountType === 'percentage' ? `${coupon.discountValue}%${coupon.maximumDiscount ? ` up to ${inr(coupon.maximumDiscount)}` : ''}` : inr(coupon.discountValue)}</dd></div>
          <div><dt className="text-muted-foreground">Minimum order</dt><dd className="font-medium">{inr(coupon.minimumOrderValue)}</dd></div>
          <div><dt className="text-muted-foreground">Validity</dt><dd className="font-medium">{coupon.startsAt} — {coupon.expiresAt}</dd></div>
          <div><dt className="text-muted-foreground">Usage</dt><dd className="font-medium">{coupon.redemptions.length}{coupon.maximumUsage === undefined ? '' : ` / ${coupon.maximumUsage}`} redeemed · {coupon.maximumUsagePerCustomer ?? 'Unlimited'} per customer</dd></div>
          <div><dt className="text-muted-foreground">Products</dt><dd className="font-medium">{categoryNames}</dd></div>
          <div><dt className="text-muted-foreground">Order type / customer</dt><dd className="font-medium">{coupon.applicableOrderType} · {coupon.customerRestriction === 'specific' ? `+91 ${coupon.customerMobile}` : 'All customers'}</dd></div>
          <div><dt className="text-muted-foreground">Discount given</dt><dd className="font-medium">{inr(coupon.redemptions.reduce((sum, redemption) => sum + redemption.discountAmount, 0))}</dd></div>
        </dl>
        <section>
          <h3 className="mb-3 font-medium">Customers who used this coupon</h3>
          {coupon.redemptions.length ? <ul className="flex flex-col divide-y divide-border rounded-xl border border-border">{coupon.redemptions.map((redemption) => <li key={`${redemption.orderId}-${redemption.mobile}`} className="flex flex-wrap items-center gap-2 p-3 text-sm"><span className="font-medium">{redemption.customerName}</span><span className="text-muted-foreground">+91 {redemption.mobile}</span><span className="ml-auto text-right"><span className="block font-medium">{inr(redemption.discountAmount)}</span><span className="text-xs text-muted-foreground">{redemption.orderId} · {redemption.redeemedAt}</span></span></li>)}</ul> : <p className="rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">No customers have used this coupon yet.</p>}
        </section>
      </div>
    </Modal>
  )
}

export function CouponManagement() {
  const coupons = useKV((state) => state.coupons)
  const toggleCoupon = useKV((state) => state.toggleCoupon)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [editor, setEditor] = useState<CouponDraft | null>(null)
  const [viewing, setViewing] = useState<Coupon | null>(null)
  const filtered = useMemo(() => coupons.filter((coupon) => {
    const matchesQuery = `${coupon.code} ${coupon.name} ${coupon.description}`.toLowerCase().includes(query.trim().toLowerCase())
    const status = couponState(coupon).label.toLowerCase().replace(' ', '-')
    const matchesStatus = statusFilter === 'all' || status === statusFilter
    return matchesQuery && matchesStatus
  }), [coupons, query, statusFilter])
  const activeCount = coupons.filter((coupon) => couponState(coupon).label === 'Active').length
  const totalSavings = coupons.reduce((sum, coupon) => sum + coupon.redemptions.reduce((used, redemption) => used + redemption.discountAmount, 0), 0)

  return (
    <>
      <PageTitle title="Coupons & offers" body="Create and manage promotional codes across the Kaarivana marketplace." action={<button onClick={() => setEditor(emptyDraft())} className={btn('primary')}><Plus /> Add new coupon</button>} />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-sm text-muted-foreground">Total coupons</p><p className="mt-1 font-serif text-2xl font-semibold">{coupons.length}</p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-sm text-muted-foreground">Currently active</p><p className="mt-1 font-serif text-2xl font-semibold">{activeCount}</p></div>
        <div className="rounded-2xl border border-border bg-card p-4"><p className="text-sm text-muted-foreground">Customer savings</p><p className="mt-1 font-serif text-2xl font-semibold tabular-nums">{inr(totalSavings)}</p></div>
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3"><Search aria-hidden="true" className="size-4 text-muted-foreground" /><span className="sr-only">Search coupons</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search code, name or description" className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" /></label>
        <label className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm"><span className="text-muted-foreground">Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-11 bg-transparent font-medium outline-none" aria-label="Filter coupons by status"><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="scheduled">Scheduled</option><option value="expired">Expired</option><option value="limit-reached">Limit reached</option></select></label>
      </div>
      <Table head={['Coupon', 'Discount', 'Validity', 'Usage', 'Status', 'Actions']} empty={!filtered.length}>
        {filtered.map((coupon) => {
          const status = couponState(coupon)
          return <tr key={coupon.id}>
            <td className={cell}><span className="font-mono font-semibold tracking-wide">{coupon.code}</span><span className="block text-xs text-muted-foreground">{coupon.name}</span></td>
            <td className={cell}>{coupon.discountType === 'percentage' ? `${coupon.discountValue}%${coupon.maximumDiscount ? ` · max ${inr(coupon.maximumDiscount)}` : ''}` : inr(coupon.discountValue)}<span className="block text-xs text-muted-foreground">Min. {inr(coupon.minimumOrderValue)}</span></td>
            <td className={cell}><span className="whitespace-nowrap">{coupon.startsAt}</span><span className="block whitespace-nowrap text-xs text-muted-foreground">to {coupon.expiresAt}</span></td>
            <td className={cell}>{coupon.redemptions.length}{coupon.maximumUsage === undefined ? '' : ` / ${coupon.maximumUsage}`}<span className="block text-xs text-muted-foreground">{inr(coupon.redemptions.reduce((sum, item) => sum + item.discountAmount, 0))} saved</span></td>
            <td className={cell}><Badge tone={status.tone}>{status.label}</Badge></td>
            <td className={cn(cell, 'min-w-56')}><div className="flex flex-wrap items-center gap-1"><button onClick={() => setViewing(coupon)} className={btn('ghost', 'sm')} aria-label={`View ${coupon.code}`}><Eye /> View</button><button onClick={() => setEditor(toDraft(coupon))} className={btn('ghost', 'sm')} aria-label={`Edit ${coupon.code}`}><Pencil /> Edit</button><button onClick={() => toggleCoupon(coupon.id, !coupon.active)} className={btn(coupon.active ? 'outline' : 'success', 'sm')} aria-label={`${coupon.active ? 'Disable' : 'Enable'} ${coupon.code}`}>{coupon.active ? <ToggleRight /> : <ToggleLeft />}{coupon.active ? 'Disable' : 'Enable'}</button></div></td>
          </tr>
        })}
      </Table>
      {editor && <CouponForm key={editor.id ?? 'new-coupon'} initial={editor} onClose={() => setEditor(null)} />}
      {viewing && <CouponDetails coupon={coupons.find((coupon) => coupon.id === viewing.id) ?? viewing} onClose={() => setViewing(null)} />}
    </>
  )
}
