'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Banknote, Check, CreditCard, Minus, Plus, ShieldCheck, Tag, Trash2, Truck, X } from 'lucide-react'
import { getCustomerPrice, READY_STAGES } from '@/lib/data'
import { evaluateCoupon } from '@/lib/coupons'
import { useKV } from '@/lib/store'
import { btn, inputCls, inr } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { DemoTag, EmptyState, Field, Timeline } from '@/components/kv/primitives'

function useCartLines() {
  const cart = useKV((s) => s.cart)
  const products = useKV((s) => s.products)
  const lines = cart.map((c) => ({ ...c, product: products.find((p) => p.id === c.productId)! })).filter((l) => l.product)
  const subtotal = lines.reduce((a, l) => a + getCustomerPrice(l.product) * l.qty, 0)
  return { lines, subtotal }
}

function Summary({ subtotal, discount = 0, children }: { subtotal: number; discount?: number; children?: React.ReactNode }) {
  return (
    <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-28">
      <h2 className="font-serif text-xl font-semibold">Order summary</h2>
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{inr(subtotal)}</dd></div>
        {discount > 0 && <div className="flex justify-between text-secondary"><dt>Coupon discount</dt><dd className="tabular-nums">− {inr(discount)}</dd></div>}
        <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="text-secondary">Free</dd></div>
        <div className="flex justify-between border-t border-border pt-3 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{inr(Math.max(0, subtotal - discount))}</dd></div>
      </dl>
      {children}
      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-secondary" /> Returns on ready-made products: Kaarivana bears return shipping charges.</p>
    </aside>
  )
}

export function CartView() {
  const { lines, subtotal } = useCartLines()
  const { setQty, removeFromCart } = useKV.getState()
  if (lines.length === 0)
    return <div className="mx-auto max-w-3xl px-6 py-20"><EmptyState title="Your cart is empty" body="Discover handmade pieces from verified artisans." action={<Link href="/shop" className={btn()}>Browse the shop</Link>} /></div>
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <h1 className="mb-8 font-serif text-4xl font-semibold tracking-tight">Your cart</h1>
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
          {lines.map((l) => (
            <li key={l.productId} className="flex gap-4 p-4 md:p-5">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted"><Image src={l.product.image} alt="" fill sizes="96px" className="object-cover" /></div>
              <div className="flex flex-1 flex-col gap-1">
                <Link href={`/product/${l.productId}`} className="font-medium hover:text-primary">{l.product.name}</Link>
                {l.customization && <p className="text-xs text-muted-foreground">Customisation: {l.customization}</p>}
                <p className="text-sm text-muted-foreground">{inr(getCustomerPrice(l.product))} each</p>
                <div className="mt-auto flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-input">
                    <button onClick={() => setQty(l.productId, l.qty - 1)} className="flex size-8 items-center justify-center" aria-label="Decrease quantity"><Minus className="size-3.5" /></button>
                    <span className="w-6 text-center text-sm tabular-nums">{l.qty}</span>
                    <button onClick={() => setQty(l.productId, Math.min(l.product.stock, l.qty + 1))} disabled={l.qty >= l.product.stock} className="flex size-8 items-center justify-center disabled:opacity-40" aria-label="Increase quantity"><Plus className="size-3.5" /></button>
                  </div>
                  <button onClick={() => removeFromCart(l.productId)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /> Remove</button>
                </div>
              </div>
              <p className="font-semibold tabular-nums">{inr(getCustomerPrice(l.product) * l.qty)}</p>
            </li>
          ))}
        </ul>
        <Summary subtotal={subtotal}><Link href="/checkout" className={btn('primary', 'lg', 'w-full')}>Proceed to checkout</Link></Summary>
      </div>
    </div>
  )
}

export function CheckoutView() {
  const router = useRouter()
  const { lines, subtotal } = useCartLines()
  const addresses = useKV((s) => s.addresses)
  const customer = useKV((s) => s.customer)
  const coupons = useKV((s) => s.coupons)
  const placeOrder = useKV((s) => s.placeOrder)
  const [addr, setAddr] = useState(addresses[0]?.id ?? 'new')
  const [newAddr, setNewAddr] = useState('')
  const [mobile, setMobile] = useState(customer.phone)
  const [payment, setPayment] = useState<'cod' | 'prepaid'>('cod')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [appliedCouponCode, setAppliedCouponCode] = useState('')
  const [couponFeedback, setCouponFeedback] = useState('')
  const couponContext = { subtotal, mobile, orderType: 'ready' as const, products: lines.map((line) => line.product) }
  const appliedEvaluation = appliedCouponCode ? evaluateCoupon(coupons, appliedCouponCode, couponContext) : null
  const couponDiscount = appliedEvaluation?.valid ? appliedEvaluation.discountAmount : 0

  const applyCoupon = () => {
    const result = evaluateCoupon(coupons, couponInput, couponContext)
    if (!result.valid) {
      setAppliedCouponCode('')
      setCouponFeedback(result.error)
      return
    }
    setCouponInput(result.coupon.code)
    setAppliedCouponCode(result.coupon.code)
    setCouponFeedback(`${result.coupon.name} applied — you saved ${inr(result.discountAmount)}.`)
  }

  const removeCoupon = () => {
    setAppliedCouponCode('')
    setCouponFeedback('Coupon removed from your order.')
  }

  if (lines.length === 0 && !processing)
    return <div className="mx-auto max-w-3xl px-6 py-20"><EmptyState title="Nothing to check out" body="Add a product to your cart first." action={<Link href="/shop" className={btn()}>Browse the shop</Link>} /></div>

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!/^[6-9]\d{9}$/.test(mobile)) errs.mobile = 'Enter a valid 10-digit Indian mobile number'
    if (addr === 'new' && newAddr.trim().length < 15) errs.address = 'Please enter a complete address with PIN code'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setProcessing(true)
    const address = addr === 'new' ? newAddr : addresses.find((a) => a.id === addr)!.line
    setTimeout(() => {
      const id = placeOrder(payment, address, mobile, undefined, appliedEvaluation?.valid ? appliedEvaluation.coupon.code : undefined)
      if (!id) {
        setProcessing(false)
        setAppliedCouponCode('')
        setCouponFeedback('This coupon is no longer eligible. Review your order and apply another code, or continue without it.')
        return
      }
      router.push(`/order/${id}`)
    }, payment === 'prepaid' ? 1600 : 800)
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">Checkout</h1>
        <DemoTag>Simulated payment</DemoTag>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-serif text-xl font-semibold">1. Delivery address</h2>
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Saved addresses">
              {[...addresses, { id: 'new', label: 'New address', line: 'Add a different delivery address' }].map((a) => (
                <label key={a.id} className={cn('flex cursor-pointer gap-3 rounded-xl border p-4 transition', addr === a.id ? 'border-primary bg-primary/5' : 'border-border hover:border-input')}>
                  <input type="radio" name="addr" checked={addr === a.id} onChange={() => setAddr(a.id)} className="mt-1 accent-primary" />
                  <span><span className="block text-sm font-medium">{a.label}</span><span className="text-sm text-muted-foreground">{a.line}</span></span>
                </label>
              ))}
            </div>
            {addr === 'new' && (
              <Field label="Full address" htmlFor="new-addr" error={errors.address}>
                <textarea id="new-addr" rows={3} value={newAddr} onChange={(e) => setNewAddr(e.target.value)} aria-invalid={!!errors.address} className={inputCls} placeholder="House no., street, area, city, state, PIN" />
              </Field>
            )}
            <Field label="Mobile number" htmlFor="mobile" hint="Used for delivery updates and guest order tracking" error={errors.mobile}>
              <input id="mobile" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))} aria-invalid={!!errors.mobile} className={inputCls} />
            </Field>
          </section>
          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
            <div><h2 className="font-serif text-xl font-semibold">2. Apply coupon code</h2><p className="mt-1 text-sm text-muted-foreground">Enter an offer code to update your order total.</p></div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="checkout-coupon" className="sr-only">Coupon code</label>
              <div className="relative flex-1"><Tag aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input id="checkout-coupon" autoComplete="off" value={couponInput} onChange={(event) => { setCouponInput(event.target.value.toUpperCase()); setAppliedCouponCode(''); setCouponFeedback('') }} className={cn(inputCls, 'pl-10 font-mono uppercase')} placeholder="Enter coupon code" /></div>
              {appliedEvaluation?.valid ? <button type="button" onClick={removeCoupon} className={btn('outline')}><X /> Remove</button> : <button type="button" onClick={applyCoupon} disabled={!couponInput.trim()} className={btn('outline', 'md', 'shrink-0 disabled:opacity-50')}>Apply</button>}
            </div>
            {appliedEvaluation?.valid ? <div role="status" className="flex flex-wrap items-center gap-2 rounded-xl bg-success/10 p-3 text-sm text-success"><Check className="size-4 shrink-0" /><span className="flex-1"><span className="font-medium">{appliedEvaluation.coupon.code}</span> · {appliedEvaluation.coupon.name} — saved {inr(appliedEvaluation.discountAmount)}</span></div> : couponFeedback ? <p role="status" className={cn('text-sm', appliedCouponCode && appliedEvaluation && !appliedEvaluation.valid ? 'text-destructive' : 'text-muted-foreground')}>{appliedCouponCode && appliedEvaluation && !appliedEvaluation.valid ? appliedEvaluation.error : couponFeedback}</p> : <p className="text-xs text-muted-foreground">Try LOOM10 for textiles or KAARI150 for a customer-specific welcome offer.</p>}
          </section>
          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-serif text-xl font-semibold">3. Payment</h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
              {[
                { id: 'cod' as const, icon: Banknote, title: 'Cash on Delivery', body: 'Pay when your order arrives.' },
                { id: 'prepaid' as const, icon: CreditCard, title: 'Prepaid', body: 'UPI, cards, netbanking (simulated).' },
              ].map((m) => (
                <label key={m.id} className={cn('flex cursor-pointer gap-3 rounded-xl border p-4 transition', payment === m.id ? 'border-primary bg-primary/5' : 'border-border hover:border-input')}>
                  <input type="radio" name="pay" checked={payment === m.id} onChange={() => setPayment(m.id)} className="sr-only" />
                  <m.icon className={cn('size-6', payment === m.id ? 'text-primary' : 'text-muted-foreground')} />
                  <span><span className="block text-sm font-medium">{m.title}</span><span className="text-xs text-muted-foreground">{m.body}</span></span>
                </label>
              ))}
            </div>
            {payment === 'prepaid' && <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">No real payment gateway is connected. Placing the order simulates a successful payment.</p>}
          </section>
        </div>
        <Summary subtotal={subtotal} discount={couponDiscount}>
          <ul className="flex flex-col gap-3 border-t border-border pt-4">
            {lines.map((l) => (
              <li key={l.productId} className="flex items-center gap-3 text-sm">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted"><Image src={l.product.image} alt="" fill sizes="48px" className="object-cover" /></div>
                <span className="flex-1 line-clamp-1">{l.product.name} × {l.qty}</span>
                <span className="tabular-nums">{inr(getCustomerPrice(l.product) * l.qty)}</span>
              </li>
            ))}
          </ul>
          <button type="submit" disabled={processing} className={btn('primary', 'lg', 'w-full')}>
            {processing && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
            {processing ? (payment === 'prepaid' ? 'Processing payment…' : 'Placing order…') : payment === 'cod' ? 'Place order (COD)' : `Pay ${inr(Math.max(0, subtotal - couponDiscount))}`}
          </button>
        </Summary>
      </div>
    </form>
  )
}

export function OrderConfirmation({ id }: { id: string }) {
  const order = useKV((s) => s.orders.find((o) => o.id === id))
  if (!order) return <div className="mx-auto max-w-3xl px-6 py-20"><EmptyState title="Order not found" body="Check the order ID and try again." /></div>
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-14 md:px-6">
      <div className="kv-fade-up flex flex-col items-center gap-4 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-success/15 text-success"><ShieldCheck className="size-8" /></span>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">Thank you — order placed!</h1>
        <p className="text-muted-foreground">Order <span className="font-mono font-medium text-foreground">{order.id}</span> · {order.payment === 'cod' ? 'Cash on Delivery' : 'Prepaid (simulated)'}{order.couponCode && <> · {order.couponCode} saved {inr(order.couponDiscount ?? 0)}</>} · {inr(order.total)}</p>
        <div className="kv-stitch kv-draw w-24" />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 font-serif text-lg font-semibold">Status</h2>
          <Timeline stages={READY_STAGES} current={order.stage} />
        </div>
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-serif text-lg font-semibold">Delivery</h2>
          <p className="text-sm text-muted-foreground">{order.address}</p>
          <p className="flex items-center gap-2 text-sm"><Truck className="size-4 text-secondary" /> Tracking ID: <span className="font-mono">{order.trackingId}</span></p>
          <DemoTag>Shiprocket placeholder</DemoTag>
          <div className="mt-auto flex flex-col gap-2">
            <Link href={`/account/orders/${order.id}`} className={btn('primary')}>Track this order</Link>
            <Link href="/shop" className={btn('outline')}>Continue shopping</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
