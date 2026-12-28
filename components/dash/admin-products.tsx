'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { LogOut, RefreshCw } from 'lucide-react'
import { categories } from '@/lib/data'
import { createClient } from '@/lib/supabase/client'
import { btn, inputCls, inr } from '@/lib/ui'

type Product = { id: string; vendor_id: string; name: string; description: string; category_id: string; image_url: string; stock: number; status: string; customer_selling_price: number | null; displayed_mrp: number | null; discount_percent: number | null; created_at: string }
type Procurement = { product_id: string; vendor_requested_price: number; negotiated_purchase_price: number | null; admin_purchase_offer: number | null; vendor_counter_price: number | null; purchase_price_status: string; offer_note: string | null }

export function AdminProducts({ email, products: initialProducts, procurement: initialProcurement }: { email: string; products: Product[]; procurement: Procurement[] }) {
  const router = useRouter()
  const [products, setProducts] = useState(initialProducts)
  const [procurement, setProcurement] = useState(initialProcurement)
  const [busyId, setBusyId] = useState('')
  const [notice, setNotice] = useState('')
  const [offers, setOffers] = useState<Record<string, string>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [selling, setSelling] = useState<Record<string, string>>({})
  const [mrp, setMrp] = useState<Record<string, string>>({})

  async function refresh() {
    const supabase = createClient()
    const [{ data: nextProducts }, { data: nextPrices }] = await Promise.all([
      supabase.from('products').select('id,vendor_id,name,description,category_id,image_url,stock,status,customer_selling_price,displayed_mrp,discount_percent,created_at').order('created_at', { ascending: false }),
      supabase.from('product_procurement').select('product_id,vendor_requested_price,negotiated_purchase_price,admin_purchase_offer,vendor_counter_price,purchase_price_status,offer_note'),
    ])
    if (nextProducts) setProducts(nextProducts as Product[])
    if (nextPrices) setProcurement(nextPrices as Procurement[])
  }

  async function run(productId: string, fn: () => Promise<{ error: { message: string } | null }>, success: string) {
    setNotice('')
    setBusyId(productId)
    const { error } = await fn()
    setBusyId('')
    if (error) { setNotice(error.message.includes('Admin account required') ? 'This account is not authorized to manage marketplace products.' : 'The change could not be saved. Refresh the list and try again.'); return }
    setNotice(success)
    await refresh()
  }

  const rpc = (name: string, payload: Record<string, unknown>) => async (): Promise<{ error: { message: string } | null }> => {
    const { error } = await createClient().rpc(name, payload)
    return { error }
  }

  async function signOut() {
    await createClient().auth.signOut()
    router.replace('/admin/login')
    router.refresh()
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border bg-card px-4 py-4 md:px-8"><div><Link href="/admin" className="text-sm text-muted-foreground hover:text-primary">Kaarivana administration</Link><p className="mt-1 text-xs text-muted-foreground">{email}</p></div><button type="button" onClick={signOut} className={btn('ghost', 'sm')}><LogOut className="size-4" /> Sign out</button></header>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Review queue</p><h1 className="mt-2 font-serif text-3xl font-semibold">Product approvals & pricing</h1><p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">Agree on the private vendor purchase price first. Then set Kaarivana’s customer price and displayed MRP independently to publish the listing.</p></div><button type="button" onClick={refresh} className={btn('outline')}><RefreshCw className="size-4" /> Refresh</button></div>
        <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm"><strong>Pricing boundary:</strong> requested / agreed purchase prices are visible only here and to the owning vendor. Shoppers only receive the approved selling price and displayed MRP.</div>
        {notice && <p role="status" className="rounded-lg bg-muted px-4 py-3 text-sm">{notice}</p>}
        {products.length === 0 ? <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">Vendor submissions will appear here.</div> : <div className="flex flex-col gap-4">{products.map((product) => {
          const price = procurement.find((item) => item.product_id === product.id)
          const priceStatus = price?.purchase_price_status ?? 'awaiting_admin'
          const waiting = product.status === 'pending'
          const discount = product.displayed_mrp && product.customer_selling_price ? Math.round((1 - product.customer_selling_price / product.displayed_mrp) * 100) : null
          return <article key={product.id} className="grid gap-5 rounded-2xl border border-border bg-card p-4 md:grid-cols-[120px_minmax(0,1fr)] md:p-5">
            <Image src={product.image_url} alt={product.name} width={120} height={120} className="size-28 rounded-xl bg-muted object-cover" unoptimized />
            <div className="min-w-0"><div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-serif text-xl font-semibold">{product.name}</h2><p className="mt-1 text-xs text-muted-foreground">Vendor {product.vendor_id.slice(0, 8)} · {categories.find((category) => category.id === product.category_id)?.name ?? product.category_id} · stock {product.stock}</p></div><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{product.status === 'approved' ? 'Live' : product.status === 'rejected' ? 'Rejected' : 'Pending review'}</span></div>
              <p className="mt-3 max-w-4xl text-sm leading-relaxed text-muted-foreground">{product.description}</p>
              {price && <div className="mt-4 grid gap-2 sm:grid-cols-3"><PriceCard label="Vendor requested" value={inr(price.vendor_requested_price)} /><PriceCard label="Agreed purchase price" value={price.negotiated_purchase_price ? inr(price.negotiated_purchase_price) : 'Not agreed'} /><PriceCard label="Negotiation status" value={priceStatus.replaceAll('_', ' ')} /></div>}
              {waiting && price && <>
                {(priceStatus === 'awaiting_admin' || priceStatus === 'vendor_countered') && <div className="mt-4 rounded-xl border border-border p-4"><h3 className="text-sm font-semibold">Purchase-price decision</h3>{priceStatus === 'vendor_countered' && <p className="mt-1 text-sm text-muted-foreground">Vendor counter: {inr(price.vendor_counter_price ?? 0)}</p>}<div className="mt-3 flex flex-wrap gap-2">{priceStatus === 'awaiting_admin' && <button type="button" disabled={busyId === product.id} onClick={() => run(product.id, rpc('admin_accept_requested_purchase_price', { p_product_id: product.id }), 'Vendor requested purchase price accepted.')} className={btn('success', 'sm')}>Accept vendor price · {inr(price.vendor_requested_price)}</button>}{priceStatus === 'vendor_countered' && <button type="button" disabled={busyId === product.id} onClick={() => run(product.id, rpc('admin_accept_vendor_counter', { p_product_id: product.id }), 'Vendor counter accepted.')} className={btn('success', 'sm')}>Accept vendor counter · {inr(price.vendor_counter_price ?? 0)}</button>}</div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"> <label className="flex flex-col gap-1 text-xs font-medium">Your offer (₹)<input type="number" min="1" max="5000000" step="1" value={offers[product.id] ?? ''} onChange={(event) => setOffers((current) => ({ ...current, [product.id]: event.target.value }))} className={inputCls} placeholder="Counter amount" /></label><label className="flex flex-col gap-1 text-xs font-medium">Note to vendor<input maxLength={500} value={notes[product.id] ?? ''} onChange={(event) => setNotes((current) => ({ ...current, [product.id]: event.target.value }))} className={inputCls} placeholder="Optional" /></label><button type="button" disabled={busyId === product.id || !offers[product.id]} onClick={() => run(product.id, rpc('admin_counter_purchase_price', { p_product_id: product.id, p_offer: Number(offers[product.id]), p_note: notes[product.id] ?? null }), 'Counter-offer sent to the vendor.')} className={btn('outline', 'sm')}>Send offer</button></div>
                </div>}
                {priceStatus === 'admin_countered' && <p className="mt-4 rounded-lg bg-muted p-3 text-sm">Offer sent: {inr(price.admin_purchase_offer ?? 0)}. Waiting for vendor acceptance or counter.</p>}
                {priceStatus === 'agreed' && <div className="mt-4 rounded-xl border border-border p-4"><h3 className="text-sm font-semibold">Set customer-facing prices</h3><p className="mt-1 text-xs leading-relaxed text-muted-foreground">This step publishes the product. The vendor’s requested and agreed cost remain private.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="flex flex-col gap-1.5 text-sm font-medium">Customer selling price (₹)<input type="number" min="1" max="5000000" step="1" value={selling[product.id] ?? ''} onChange={(event) => setSelling((current) => ({ ...current, [product.id]: event.target.value }))} className={inputCls} placeholder="250" /></label><label className="flex flex-col gap-1.5 text-sm font-medium">Displayed MRP (₹)<input type="number" min="1" max="5000000" step="1" value={mrp[product.id] ?? ''} onChange={(event) => setMrp((current) => ({ ...current, [product.id]: event.target.value }))} className={inputCls} placeholder="299" /></label></div><p className="mt-2 text-xs text-muted-foreground">Discount shown: {selling[product.id] && mrp[product.id] && Number(mrp[product.id]) > Number(selling[product.id]) ? `${Math.round((1 - Number(selling[product.id]) / Number(mrp[product.id])) * 100)}%` : 'Enter an MRP above the selling price.'}</p><button type="button" disabled={busyId === product.id || !selling[product.id] || !mrp[product.id]} onClick={() => run(product.id, rpc('admin_approve_product', { p_product_id: product.id, p_customer_selling_price: Number(selling[product.id]), p_displayed_mrp: Number(mrp[product.id]) }), 'Product approved and published.')} className={btn('primary', 'sm')}>Approve and publish</button></div>}
                <button type="button" disabled={busyId === product.id} onClick={() => run(product.id, rpc('admin_reject_product', { p_product_id: product.id }), 'Product rejected.')} className={btn('danger', 'sm')}>Reject listing</button>
              </>}
              {!waiting && product.status === 'approved' && product.customer_selling_price && product.displayed_mrp && <p className="mt-4 text-sm">Customer price <strong>{inr(product.customer_selling_price)}</strong> · displayed MRP <span className="line-through">{inr(product.displayed_mrp)}</span>{discount !== null && ` · ${discount}% off`}</p>}
            </div>
          </article>
        })}</div>}
      </div>
    </main>
  )
}

function PriceCard({ label, value }: { label: string; value: string }) {
  return <p className="rounded-lg bg-muted/60 p-3 text-sm"><span className="block text-xs capitalize text-muted-foreground">{label}</span><strong className="mt-1 block capitalize">{value}</strong></p>
}
