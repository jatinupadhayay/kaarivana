'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ArrowLeft, ImagePlus, LogOut, PackagePlus, RefreshCw } from 'lucide-react'
import { categories } from '@/lib/data'
import { createClient } from '@/lib/supabase/client'
import { btn, inputCls, inr } from '@/lib/ui'

type Product = { id: string; name: string; description: string; category_id: string; image_url: string; stock: number; status: string; created_at: string }
type Procurement = { product_id: string; vendor_requested_price: number; negotiated_purchase_price: number | null; admin_purchase_offer: number | null; vendor_counter_price: number | null; purchase_price_status: string; offer_note: string | null }

export function VendorProducts({ email, products: initialProducts, procurement: initialProcurement }: { email: string; products: Product[]; procurement: Procurement[] }) {
  const router = useRouter()
  const [products, setProducts] = useState(initialProducts)
  const [procurement, setProcurement] = useState(initialProcurement)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [image, setImage] = useState<File | null>(null)

  async function refresh() {
    setBusy(true)
    const supabase = createClient()
    const [{ data: nextProducts }, { data: nextPrices }] = await Promise.all([
      supabase.from('products').select('id,name,description,category_id,image_url,stock,status,created_at').order('created_at', { ascending: false }),
      supabase.from('product_procurement').select('product_id,vendor_requested_price,negotiated_purchase_price,admin_purchase_offer,vendor_counter_price,purchase_price_status,offer_note'),
    ])
    if (nextProducts) setProducts(nextProducts as Product[])
    if (nextPrices) setProcurement(nextPrices as Procurement[])
    setBusy(false)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const description = String(form.get('description') ?? '').trim()
    const categoryId = String(form.get('category') ?? '')
    const requestedPrice = Number(form.get('requestedPrice'))
    const stock = Number(form.get('stock'))
    if (name.length < 3 || name.length > 160 || description.length < 10 || description.length > 5000 || !Number.isSafeInteger(requestedPrice) || requestedPrice < 1 || requestedPrice > 5000000 || !Number.isSafeInteger(stock) || stock < 0 || stock > 100000 || !image) {
      setMessage('Complete all fields with a valid price and stock count. A JPG, PNG, or WebP image (up to 10 MB) is required.')
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 10 * 1024 * 1024) {
      setMessage('Choose a JPG, PNG, or WebP image no larger than 10 MB.')
      return
    }
    setBusy(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setBusy(false); router.replace('/vendor/login'); return }
    const extension = image.type === 'image/jpeg' ? 'jpg' : image.type === 'image/png' ? 'png' : 'webp'
    const storagePath = `${user.id}/${crypto.randomUUID()}.${extension}`
    const { error: uploadError } = await supabase.storage.from('marketplace-products').upload(storagePath, image, { contentType: image.type, upsert: false })
    if (uploadError) { setBusy(false); setMessage('Product image upload failed. Check your connection and try again.'); return }
    const { data: publicUrl } = supabase.storage.from('marketplace-products').getPublicUrl(storagePath)
    const { error } = await supabase.rpc('create_vendor_product', {
      p_name: name,
      p_description: description,
      p_category_id: categoryId,
      p_image_url: publicUrl.publicUrl,
      p_stock: stock,
      p_vendor_requested_price: requestedPrice,
    })
    setBusy(false)
    if (error) { setMessage(error.message.includes('Vendor account required') ? 'This account cannot submit vendor listings.' : 'The listing could not be submitted. Check the details and try again.'); return }
    event.currentTarget.reset()
    setImage(null)
    setMessage('Listing submitted. It stays hidden from shoppers while Kaarivana reviews the purchase price and product details.')
    await refresh()
  }

  async function answer(productId: string, action: 'accept' | 'counter' | 'decline', amount?: number) {
    setMessage('')
    setBusy(true)
    const { error } = await createClient().rpc('vendor_respond_purchase_offer', { p_product_id: productId, p_action: action, p_counter: amount ?? null })
    setBusy(false)
    if (error) { setMessage('That price response could not be saved. Refresh and try again.'); return }
    setMessage(action === 'accept' ? 'Purchase price accepted.' : action === 'counter' ? 'Counter-offer sent to Kaarivana.' : 'Offer declined.')
    await refresh()
  }

  async function signOut() {
    await createClient().auth.signOut()
    router.replace('/vendor/login')
    router.refresh()
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border bg-card px-4 py-4 md:px-8">
        <div><Link href="/vendor" className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="size-4" /> Artist portal</Link><p className="mt-1 text-xs text-muted-foreground">{email}</p></div>
        <button type="button" onClick={signOut} className={btn('ghost', 'sm')}><LogOut className="size-4" /> Sign out</button>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Artist workspace</p><h1 className="mt-2 font-serif text-3xl font-semibold">Your product listings</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Submit the price Kaarivana pays you. Our team negotiates that amount with you, then sets a separate customer price before the item goes live.</p></div><button type="button" onClick={refresh} disabled={busy} className={btn('outline')}><RefreshCw className="size-4" /> Refresh</button></div>
        {message && <p role="status" className="rounded-xl border border-border bg-card px-4 py-3 text-sm">{message}</p>}
        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <form onSubmit={submit} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 md:p-6">
            <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><PackagePlus className="size-5" /></span><div><h2 className="font-serif text-xl font-semibold">List a product</h2><p className="text-xs text-muted-foreground">Every listing is reviewed before publication.</p></div></div>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Product name<input name="name" required minLength={3} maxLength={160} className={inputCls} placeholder="Hand-painted terracotta bowl" /></label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Description<textarea name="description" required minLength={10} maxLength={5000} rows={4} className={inputCls} placeholder="Materials, dimensions, and how it is made" /></label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Category<select name="category" required className={inputCls}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <div className="grid gap-4 sm:grid-cols-2"><label className="flex flex-col gap-1.5 text-sm font-medium">Your requested price (₹)<input name="requestedPrice" required type="number" min="1" max="5000000" step="1" className={inputCls} placeholder="150" /></label><label className="flex flex-col gap-1.5 text-sm font-medium">Stock available<input name="stock" required type="number" min="0" max="100000" step="1" className={inputCls} defaultValue="1" /></label></div>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-input p-4 text-sm hover:border-primary"><ImagePlus className="size-5 shrink-0 text-primary" /><span className="min-w-0 flex-1 truncate">{image?.name ?? 'Choose product image (JPG, PNG, WebP)'}</span><input required type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => setImage(event.target.files?.[0] ?? null)} /></label>
            <button disabled={busy} className={btn('primary', 'lg')}>{busy ? 'Saving…' : 'Submit for review'}</button>
          </form>
          <section className="flex flex-col gap-4"><div><h2 className="font-serif text-xl font-semibold">Price discussion</h2><p className="mt-1 text-sm text-muted-foreground">Your requested and agreed purchase prices are private to you and Kaarivana.</p></div>
            {products.length === 0 ? <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">Your submitted products will appear here.</div> : products.map((product) => {
              const price = procurement.find((item) => item.product_id === product.id)
              const status = price?.purchase_price_status ?? 'awaiting_admin'
              return <article key={product.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row"><Image src={product.image_url} alt={product.name} width={96} height={96} className="size-24 rounded-xl bg-muted object-cover" unoptimized /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-medium">{product.name}</h3><p className="text-xs text-muted-foreground">{categories.find((category) => category.id === product.category_id)?.name ?? product.category_id} · {product.stock} in stock</p></div><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{product.status === 'approved' ? 'Live' : product.status === 'rejected' ? 'Not approved' : 'Under review'}</span></div>
                {price && <div className="mt-3 grid grid-cols-2 gap-2 text-sm"><p className="rounded-lg bg-muted/60 p-2"><span className="block text-xs text-muted-foreground">Your requested</span>{inr(price.vendor_requested_price)}</p><p className="rounded-lg bg-muted/60 p-2"><span className="block text-xs text-muted-foreground">Agreed purchase price</span>{price.negotiated_purchase_price ? inr(price.negotiated_purchase_price) : 'Pending'}</p></div>}
                {price?.offer_note && <p className="mt-2 text-xs text-muted-foreground">Kaarivana: {price.offer_note}</p>}
                {status === 'admin_countered' && price && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="mr-auto text-sm">Kaarivana offers <strong>{inr(price.admin_purchase_offer ?? 0)}</strong></span><button type="button" disabled={busy} onClick={() => answer(product.id, 'accept')} className={btn('success', 'sm')}>Accept</button><CounterForm productId={product.id} disabled={busy} onSend={(amount) => answer(product.id, 'counter', amount)} /><button type="button" disabled={busy} onClick={() => answer(product.id, 'decline')} className={btn('danger', 'sm')}>Decline</button></div>}
                {status === 'awaiting_admin' && <p className="mt-3 text-xs text-muted-foreground">Waiting for Kaarivana to accept or counter your requested price.</p>}
                {status === 'vendor_countered' && price && <p className="mt-3 text-sm text-muted-foreground">Your counter of {inr(price.vendor_counter_price ?? 0)} is with Kaarivana for review.</p>}
                {status === 'agreed' && product.status === 'pending' && <p className="mt-3 text-sm text-muted-foreground">Purchase price agreed. Kaarivana is setting the customer price and completing product review.</p>}
                {status === 'rejected' && <p className="mt-3 text-sm text-muted-foreground">The purchase-price discussion was declined. Contact Kaarivana for next steps.</p>}
              </div></article>
            })}
          </section>
        </section>
      </div>
    </main>
  )
}

function CounterForm({ productId, disabled, onSend }: { productId: string; disabled: boolean; onSend: (amount: number) => void }) {
  const [amount, setAmount] = useState('')
  const inputId = `vendor-counter-${productId}`
  return <form className="flex items-center gap-1" onSubmit={(event) => { event.preventDefault(); const value = Number(amount); if (Number.isSafeInteger(value) && value > 0 && value <= 5000000) onSend(value) }}><label className="sr-only" htmlFor={inputId}>Counter price in rupees</label><input id={inputId} type="number" min="1" max="5000000" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="₹ counter" className="h-9 w-28 rounded-lg border border-input bg-background px-2 text-sm" /><button disabled={disabled || !amount} className={btn('outline', 'sm')}>Counter</button></form>
}
