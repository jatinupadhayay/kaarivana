'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { AlertTriangle, BadgeCheck, CheckCircle2, Lock, MessageSquarePlus, Upload, X } from 'lucide-react'
import { categories, CUSTOM_OTHER_CATEGORY, CUSTOM_STAGES, getCategory } from '@/lib/data'
import { evaluateCoupon } from '@/lib/coupons'
import { useKV } from '@/lib/store'
import { btn, inputCls, inr } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { Badge, DemoTag, EmptyState, Field, Modal, StatusBadge, Timeline } from '@/components/kv/primitives'

export function CustomRequestForm() {
  const router = useRouter()
  const createRequest = useKV((s) => s.createRequest)
  const vendors = useKV((s) => s.vendors)
  const [step, setStep] = useState(1)
  const [categoryId, setCategoryId] = useState('')
  const [categoryDetails, setCategoryDetails] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [refs, setRefs] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [price, setPrice] = useState('')
  const [deadline, setDeadline] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const matching = vendors.filter((v) => v.categories.includes(categoryId))

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/') && f.size < 5_000_000).slice(0, 4 - refs.length)
    if (valid.length < files.length) setErrors((e) => ({ ...e, refs: 'Only images under 5 MB, max 4 files' }))
    setUploading(true)
    Promise.all(valid.map((f) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(f) }))).then((urls) => {
      setTimeout(() => { setRefs((r) => [...r, ...urls]); setUploading(false) }, 700)
    })
  }

  const validate = (s: number) => {
    const e: Record<string, string> = {}
    if (s === 1 && !categoryId) e.category = 'Choose a craft category'
    if (s === 2) {
      if (categoryId === CUSTOM_OTHER_CATEGORY.id && categoryDetails.trim().length < 3) e.categoryDetails = 'Describe the craft or item you have in mind'
      if (title.trim().length < 5) e.title = 'Give your request a short title (5+ characters)'
      if (description.trim().length < 30) e.description = 'Describe size, colours and details (30+ characters)'
    }
    if (s === 3) {
      const n = Number(price)
      if (!n || n < 500) e.price = 'Offer at least ₹500'
      if (n > 500000) e.price = 'Offers above ₹5,00,000 need manual review'
      if (!deadline) e.deadline = 'Pick a preferred delivery date'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => validate(step) && setStep((s) => s + 1)
  const submit = () => {
    if (!validate(3)) return
    setSubmitting(true)
    setTimeout(() => {
      const id = createRequest({ categoryId, categoryDetails: categoryId === CUSTOM_OTHER_CATEGORY.id ? categoryDetails.trim() : undefined, title, description, refs: refs.length ? refs : ['/images/custom.png'], offeredPrice: Number(price), deadline })
      router.push(`/custom/${id}?new=1`)
    }, 900)
  }

  const steps = ['Category', 'Your idea', 'Price & date', 'Review']
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Custom commission</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-balance md:text-5xl">Describe it. Name your price. An artist makes it.</h1>
      <p className="mt-3 text-muted-foreground">Your request goes to artists who work in the chosen craft. The first artist to accept your offered price is locked in. Custom orders are prepaid only.</p>

      <ol className="mt-8 flex gap-2" aria-label="Form progress">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-1 flex-col gap-2">
            <span className={cn('h-1 rounded-full transition-colors duration-500', i < step ? 'bg-primary' : 'bg-border')} />
            <span className={cn('text-xs', i + 1 === step ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{s}</span>
          </li>
        ))}
      </ol>

      <div key={step} className="kv-fade-up mt-8 rounded-2xl border border-border bg-card p-6 md:p-8">
        {step === 1 && (
          <fieldset className="flex flex-col gap-4">
            <legend className="mb-4 font-serif text-xl font-semibold">Which craft?</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[...categories, CUSTOM_OTHER_CATEGORY].map((c) => (
                <button key={c.id} type="button" onClick={() => setCategoryId(c.id)} aria-pressed={categoryId === c.id} className={cn('flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition', categoryId === c.id ? 'border-primary bg-primary/5' : 'border-border hover:border-input')}>
                  <span className="text-sm font-medium">{c.name}</span>
                  <span className="text-xs text-muted-foreground">{c.blurb}</span>
                </button>
              ))}
            </div>
            {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
            {categoryId && <p className="text-sm text-secondary">{matching.length} matching artist(s) will receive your request.</p>}
          </fieldset>
        )}
        {step === 2 && (
          <div className="flex flex-col gap-5">
            {categoryId === CUSTOM_OTHER_CATEGORY.id && <Field label="What kind of craft or item?" htmlFor="other-category" error={errors.categoryDetails}><input id="other-category" value={categoryDetails} onChange={(e) => setCategoryDetails(e.target.value)} maxLength={100} aria-invalid={!!errors.categoryDetails} className={inputCls} placeholder="e.g. handmade leather accessories" /></Field>}
            <Field label="Title" htmlFor="t" error={errors.title}><input id="t" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} aria-invalid={!!errors.title} className={inputCls} placeholder="e.g. Madhubani panel with our names" /></Field>
            <Field label="Description & requirements" htmlFor="d" hint={`${description.length}/600`} error={errors.description}>
              <textarea id="d" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={600} aria-invalid={!!errors.description} className={inputCls} placeholder="Size, colours, materials, motifs, any text to include…" />
            </Field>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Reference images <span className="font-normal text-muted-foreground">(optional, up to 4)</span></span>
              <label className={cn('flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-input p-6 text-center transition hover:border-primary hover:bg-primary/5', uploading && 'pointer-events-none opacity-70')}>
                {uploading ? <span className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /> : <Upload className="size-6 text-primary" />}
                <span className="text-sm">{uploading ? 'Uploading…' : 'Click to upload sketches or inspiration'}</span>
                <span className="text-xs text-muted-foreground">PNG or JPG, under 5 MB · stays in your browser (demo)</span>
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} disabled={refs.length >= 4} />
              </label>
              {errors.refs && <p className="text-xs text-destructive">{errors.refs}</p>}
              {refs.length > 0 && (
                <ul className="flex flex-wrap gap-3">
                  {refs.map((r, i) => (
                    <li key={i} className="relative size-20 overflow-hidden rounded-lg bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r} alt={`Reference ${i + 1}`} className="size-full object-cover" />
                      <button type="button" onClick={() => setRefs((x) => x.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-card/90 p-0.5" aria-label={`Remove reference ${i + 1}`}><X className="size-3" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="flex flex-col gap-5">
            <Field label="Your offered price (₹)" htmlFor="p" hint="You decide the price. Artists accept or decline it." error={errors.price}>
              <input id="p" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} aria-invalid={!!errors.price} className={cn(inputCls, 'font-serif text-2xl')} placeholder="5000" />
            </Field>
            <Field label="Preferred delivery by" htmlFor="dl" error={errors.deadline}>
              <input id="dl" type="date" min="2026-12-28" value={deadline} onChange={(e) => setDeadline(e.target.value)} aria-invalid={!!errors.deadline} className={inputCls} />
            </Field>
            <p className="rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">Tip: offers that reflect material and labour costs get accepted faster. If artists decline for pricing, you’ll be prompted to raise your offer.</p>
          </div>
        )}
        {step === 4 && (
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-muted-foreground">Category</dt><dd className="font-medium">{getCategory(categoryId)?.name}</dd></div>
            {categoryDetails && <div><dt className="text-muted-foreground">Craft details</dt><dd className="font-medium">{categoryDetails}</dd></div>}
            <div><dt className="text-muted-foreground">Offered price</dt><dd className="font-serif text-xl font-semibold">{inr(Number(price))}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted-foreground">Title</dt><dd className="font-medium">{title}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted-foreground">Description</dt><dd className="leading-relaxed">{description}</dd></div>
            <div><dt className="text-muted-foreground">Delivery by</dt><dd className="font-medium">{deadline}</dd></div>
            <div><dt className="text-muted-foreground">References</dt><dd className="font-medium">{refs.length || 'None'}</dd></div>
          </dl>
        )}
        <div className="mt-8 flex justify-between gap-3">
          <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 1} className={btn('ghost')}>Back</button>
          {step < 4 ? (
            <button type="button" onClick={next} className={btn('primary')}>Continue</button>
          ) : (
            <button type="button" onClick={submit} disabled={submitting} className={btn('primary')}>
              {submitting && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
              {submitting ? 'Sending to artists…' : 'Submit custom request'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function CustomRequestDetail({ id, isNew }: { id: string; isNew?: boolean }) {
  const req = useKV((s) => s.requests.find((r) => r.id === id))
  const vendors = useKV((s) => s.vendors)
  const order = useKV((s) => s.orders.find((o) => o.customRequestId === id))
  const cancellation = useKV((s) => s.cancellations.find((c) => c.orderId === order?.id))
  const couponList = useKV((s) => s.coupons)
  const customerPhone = useKV((s) => s.customer.phone)
  const { artistAccept, artistReject, simulateNoAcceptance, payCustom, addChange, decideChange, advanceCustom, toast, requestCancellation } = useKV.getState()
  const [change, setChange] = useState('')
  const [payOpen, setPayOpen] = useState(false)
  const [paying, setPaying] = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [appliedCouponCode, setAppliedCouponCode] = useState('')
  const [couponFeedback, setCouponFeedback] = useState('')
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  if (!req) return <div className="mx-auto max-w-3xl px-6 py-20"><EmptyState title="Request not found" body="It may have been removed." action={<Link href="/custom" className={btn()}>New request</Link>} /></div>

  const couponContext = { subtotal: req.offeredPrice, mobile: customerPhone, orderType: 'custom' as const, products: [{ categoryId: req.categoryId }] }
  const appliedCustomCoupon = appliedCouponCode ? evaluateCoupon(couponList, appliedCouponCode, couponContext) : null
  const customDiscount = appliedCustomCoupon?.valid ? appliedCustomCoupon.discountAmount : 0
  const applyCustomCoupon = () => {
    const result = evaluateCoupon(couponList, couponInput, couponContext)
    if (!result.valid) {
      setAppliedCouponCode('')
      setCouponFeedback(result.error)
      return
    }
    setCouponInput(result.coupon.code)
    setAppliedCouponCode(result.coupon.code)
    setCouponFeedback(`${result.coupon.name} applied — you saved ${inr(result.discountAmount)}.`)
  }

  const matching = vendors.filter((v) => v.categories.includes(req.categoryId))
  const artist = vendors.find((v) => v.id === req.artistId)
  const cancelled = req.status === 'cancelled'
  const remaining = 3 - req.changes.length
  const pricingRejected = req.cancelReason === 'pricing'
  const otherVendor = matching.find((m) => m.id !== req.artistId) ?? vendors.find((v) => v.id !== req.artistId)

  const pay = () => {
    if (appliedCouponCode && !appliedCustomCoupon?.valid) {
      setCouponFeedback(appliedCustomCoupon && !appliedCustomCoupon.valid ? appliedCustomCoupon.error : 'This coupon is no longer available.')
      return
    }
    setPaying(true)
    setTimeout(() => {
      const paid = payCustom(req.id, appliedCustomCoupon?.valid ? appliedCustomCoupon.coupon.code : undefined)
      setPaying(false)
      if (!paid) {
        setCouponFeedback('This offer is no longer eligible. Remove it or apply another coupon, then try again.')
        return
      }
      setPayOpen(false)
      toast({ title: 'Payment successful (simulated)', body: 'Production can now begin.', tone: 'success' })
    }, 1400)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      {isNew && (
        <div className="kv-fade-up mb-8 flex items-start gap-4 rounded-2xl border border-secondary/30 bg-secondary/10 p-5">
          <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-secondary" />
          <div>
            <p className="font-medium">Request submitted</p>
            <p className="text-sm text-muted-foreground">{req.categoryId === CUSTOM_OTHER_CATEGORY.id ? 'The Kaarivana team will review your request and match it with an artist.' : `Sent to ${matching.length} matching artist(s) in ${getCategory(req.categoryId)?.name}. We’ll notify you as soon as one accepts.`}</p>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs text-muted-foreground">{req.id} · created {req.createdAt}</p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance md:text-4xl">{req.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={req.status} label={req.status === 'open' ? 'Waiting for artists' : req.status === 'locked' ? 'Artist locked in' : 'Cancelled'} />
            <Badge tone="info">{getCategory(req.categoryId)?.name}</Badge>
            <Badge tone="brand">Offered {inr(req.offeredPrice)}</Badge>
            {req.paid && <Badge tone="success">Prepaid</Badge>}
          </div>
        </div>
        <Link href="/account?tab=custom" className={btn('outline', 'sm')}>All my requests</Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-8">
          {cancelled && (
            <div role="alert" className="flex items-start gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
              <AlertTriangle className="mt-0.5 size-6 shrink-0 text-destructive" />
              <div className="flex flex-col gap-2">
                <p className="font-medium">Request cancelled — {pricingRejected ? 'artists felt the price was too low' : 'no artist accepted'}</p>
                <p className="text-sm text-muted-foreground">{pricingRejected ? 'Consider increasing your offered price and submitting a new request. Nothing was charged.' : 'No matching artist could take this request. Nothing was charged. You can try again with different details or a higher offer.'}</p>
                <Link href="/custom" className={btn('primary', 'sm', 'w-fit')}>Submit a new request{pricingRejected ? ' with a higher offer' : ''}</Link>
              </div>
            </div>
          )}

          {req.status === 'locked' && !req.paid && (
            <div className="flex flex-col gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center">
              <Lock className="size-6 shrink-0 text-primary" />
              <div className="flex-1">
                <p className="font-medium">{artist?.name} accepted your offer of {inr(req.offeredPrice)}</p>
                <p className="text-sm text-muted-foreground">This request is now closed to other artists. Complete prepaid payment to begin production.</p>
              </div>
              <button onClick={() => setPayOpen(true)} className={btn('primary')}>Pay {inr(req.offeredPrice)}</button>
            </div>
          )}

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-5 font-serif text-xl font-semibold">Status</h2>
            <Timeline stages={CUSTOM_STAGES} current={req.stage} cancelled={cancelled} />
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold">Change requests</h2>
              <Badge tone={remaining > 0 ? 'brand' : 'neutral'}><MessageSquarePlus className="size-3" /> {remaining} of 3 remaining</Badge>
            </div>
            <p className="text-sm text-muted-foreground">All changes are subject to the artist’s approval. There is no direct chat with the artist — Kaarivana relays requests.</p>
            {req.status !== 'locked' ? (
              <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">Change requests open once an artist accepts.</p>
            ) : (
              <>
                {req.changes.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {req.changes.map((c, i) => (
                      <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3 transition-colors">
                        <span className="text-xs text-muted-foreground">#{i + 1}</span>
                        <span className="flex-1 text-sm">{c.text}</span>
                        <StatusBadge status={c.status} />
                        {c.status === 'pending' && (
                          <span className="flex gap-1">
                            <DemoTag>Simulate artist</DemoTag>
                            <button onClick={() => decideChange(req.id, c.id, 'accepted')} className={btn('success', 'sm')}>Approve</button>
                            <button onClick={() => decideChange(req.id, c.id, 'rejected')} className={btn('danger', 'sm')}>Reject</button>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {remaining > 0 && req.stage < 5 ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (change.trim().length < 5) return toast({ title: 'Describe the change in a few words', tone: 'error' })
                      addChange(req.id, change.trim())
                      setChange('')
                      toast({ title: 'Change request sent', body: `${remaining - 1} remaining`, tone: 'info' })
                    }}
                    className="flex gap-2"
                  >
                    <label htmlFor="chg" className="sr-only">Describe a change</label>
                    <input id="chg" value={change} onChange={(e) => setChange(e.target.value)} maxLength={200} className={inputCls} placeholder="e.g. Use a deeper red for the border" />
                    <button className={btn('primary', 'md', 'shrink-0')}>Request</button>
                  </form>
                ) : (
                  <p className="text-sm text-muted-foreground">{remaining === 0 ? 'You’ve used all three change requests.' : 'Changes close once production is complete.'}</p>
                )}
              </>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-serif text-lg font-semibold">Your brief</h2>
            {req.categoryDetails && <p className="text-sm"><span className="font-medium">Craft details: </span>{req.categoryDetails}</p>}
            <p className="text-sm leading-relaxed text-muted-foreground">{req.description}</p>
            <div className="flex flex-wrap gap-2">
              {req.refs.map((r, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={r} alt={`Reference ${i + 1}`} className="size-16 rounded-lg object-cover" />
              ))}
            </div>
            <p className="text-sm">Deliver by <span className="font-medium">{req.deadline}</span></p>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-serif text-lg font-semibold">Artist responses</h2>
            <ul className="flex flex-col gap-2">
              {matching.map((v) => {
                const r = req.responses.find((x) => x.vendorId === v.id)
                return (
                  <li key={v.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-1">{v.name} {req.artistId === v.id && <BadgeCheck className="size-4 text-secondary" />}</span>
                    {r ? <StatusBadge status={r.decision} label={r.decision === 'rejected' ? `Declined · ${r.reason}` : 'Accepted'} /> : <Badge>{req.status === 'locked' ? 'Closed' : 'Reviewing'}</Badge>}
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-gold/50 bg-gold/5 p-6">
            <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Prototype controls</h2><DemoTag>Simulated</DemoTag></div>
            <p className="text-xs text-muted-foreground">Trigger artist-side events to see each state.</p>
            {req.status === 'open' && (
              <div className="flex flex-col gap-2">
                {matching[0] && <button onClick={() => artistAccept(req.id, matching[0].id)} className={btn('success', 'sm')}>{matching[0].name} accepts</button>}
                {matching.map((m) => !req.responses.some((r) => r.vendorId === m.id) && (
                  <button key={m.id} onClick={() => artistReject(req.id, m.id, 'Price too low')} className={btn('danger', 'sm')}>{m.name} rejects: price too low</button>
                ))}
                {matching.map((m) => !req.responses.some((r) => r.vendorId === m.id) && (
                  <button key={`${m.id}-o`} onClick={() => artistReject(req.id, m.id, 'Timeline not feasible')} className={btn('outline', 'sm')}>{m.name} rejects: timeline</button>
                ))}
                <button onClick={() => simulateNoAcceptance(req.id)} className={btn('ghost', 'sm')}>Response window expires</button>
              </div>
            )}
            {req.status === 'locked' && (
              <div className="flex flex-col gap-2">
                {otherVendor && <button onClick={() => artistAccept(req.id, otherVendor.id)} className={btn('outline', 'sm')}>Another artist tries to accept</button>}
                {req.paid && req.stage < 6 && !order?.cancelled && <button onClick={() => advanceCustom(req.id)} className={btn('secondary', 'sm')}>Advance to “{CUSTOM_STAGES[req.stage + 1]}”</button>}
              </div>
            )}
            {cancelled && <p className="text-xs text-muted-foreground">Request is closed.</p>}
          </div>

          {order && req.paid && (
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
              <h2 className="font-serif text-lg font-semibold">Order {order.id}</h2>
              <Link href={`/account/orders/${order.id}`} className={btn('outline', 'sm')}>View shipment & tracking</Link>
              {order.cancelled ? <Badge tone="danger">Cancelled</Badge> : cancellation ? <StatusBadge status={cancellation.status} label={`Cancellation ${cancellation.status}`} /> : order.stage < 6 && <button onClick={() => setCancelOpen(true)} className={btn('danger', 'sm')}>Request cancellation</button>}
            </div>
          )}
        </aside>
      </div>

      <Modal open={payOpen} onClose={() => !paying && setPayOpen(false)} title="Prepaid payment" footer={<><button onClick={() => setPayOpen(false)} disabled={paying} className={btn('ghost')}>Cancel</button><button onClick={pay} disabled={paying} className={btn('primary')}>{paying && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}{paying ? 'Processing…' : `Pay ${inr(Math.max(0, req.offeredPrice - customDiscount))}`}</button></>}>
        <div className="flex flex-col gap-3 text-sm">
          <p>Custom orders are <strong>prepaid only</strong>. Your payment is held by Kaarivana and released to the artist per the payout schedule.</p>
          <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
            <label htmlFor="custom-coupon" className="font-medium">Apply coupon code</label>
            <div className="flex flex-col gap-2 sm:flex-row"><input id="custom-coupon" autoComplete="off" value={couponInput} onChange={(event) => { setCouponInput(event.target.value.toUpperCase()); setAppliedCouponCode(''); setCouponFeedback('') }} className={cn(inputCls, 'font-mono uppercase')} placeholder="Enter coupon code" />{appliedCustomCoupon?.valid ? <button type="button" onClick={() => { setAppliedCouponCode(''); setCouponFeedback('Coupon removed from your order.') }} className={btn('outline', 'sm')}>Remove</button> : <button type="button" onClick={applyCustomCoupon} disabled={!couponInput.trim()} className={btn('outline', 'sm')}>Apply</button>}</div>
            {appliedCustomCoupon?.valid ? <p role="status" className="text-sm text-success">{appliedCustomCoupon.coupon.code} applied · saved {inr(appliedCustomCoupon.discountAmount)}</p> : couponFeedback ? <p role="status" className={cn('text-sm', appliedCouponCode ? 'text-destructive' : 'text-muted-foreground')}>{appliedCouponCode && appliedCustomCoupon && !appliedCustomCoupon.valid ? appliedCustomCoupon.error : couponFeedback}</p> : <p className="text-xs text-muted-foreground">Only offers eligible for custom orders can be used here.</p>}
          </div>
          <div className="flex flex-col gap-2 rounded-lg bg-muted p-3"><div className="flex justify-between"><span>Agreed price</span><span>{inr(req.offeredPrice)}</span></div>{customDiscount > 0 && <div className="flex justify-between text-success"><span>Coupon discount</span><span>− {inr(customDiscount)}</span></div>}<div className="flex justify-between border-t border-border pt-2 font-semibold"><span>Total payable</span><span>{inr(Math.max(0, req.offeredPrice - customDiscount))}</span></div></div>
          <DemoTag>No real payment gateway connected</DemoTag>
        </div>
      </Modal>

      {order && (
        <CancelModal open={cancelOpen} onClose={() => setCancelOpen(false)} stage={req.stage} total={order.total} reason={cancelReason} setReason={setCancelReason} onConfirm={() => { requestCancellation(order.id, cancelReason || 'Changed my mind'); setCancelOpen(false); toast({ title: 'Cancellation requested', body: 'Admin will review the applicable deductions.', tone: 'info' }) }} />
      )}
    </div>
  )
}

export function CancelModal({ open, onClose, stage, total, reason, setReason, onConfirm, ready }: { open: boolean; onClose: () => void; stage: number; total: number; reason: string; setReason: (s: string) => void; onConfirm: () => void; ready?: boolean }) {
  const fee = Math.round(total * 0.05)
  const scenario = ready ? 'ready' : stage < 3 ? 'pre' : stage === 3 ? 'progress' : 'complete'
  return (
    <Modal open={open} onClose={onClose} title={ready ? 'Request a return / cancellation' : 'Request cancellation'} footer={<><button onClick={onClose} className={btn('ghost')}>Keep order</button><button onClick={onConfirm} className={btn('primary')}>Submit for admin review</button></>}>
      <div className="flex flex-col gap-4 text-sm">
        {scenario === 'ready' && <p>Ready-made returns: <strong>Kaarivana bears return shipping charges</strong>. Prepaid refunds are initiated by admin after the item is verified.</p>}
        {scenario === 'pre' && <p>Production hasn’t started. A full refund applies once admin approves.</p>}
        {scenario === 'progress' && (
          <div className="flex flex-col gap-2">
            <p>Production has started, so cancellation needs admin approval. Estimated deductions:</p>
            <dl className="flex flex-col gap-1 rounded-lg bg-muted p-3">
              <div className="flex justify-between"><dt>Order total</dt><dd>{inr(total)}</dd></div>
              <div className="flex justify-between"><dt>Cancellation fee (5%)</dt><dd>− {inr(fee)}</dd></div>
              <div className="flex justify-between"><dt>Approved artist expenses</dt><dd className="text-muted-foreground">Verified by admin</dd></div>
            </dl>
          </div>
        )}
        {scenario === 'complete' && <p className="rounded-lg bg-destructive/5 p-3">Work is complete. As agreed, completed custom work is charged at <strong>100%</strong> — no refund applies.</p>}
        <Field label="Reason" htmlFor="cr"><input id="cr" value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls} placeholder="Tell us why" /></Field>
        <DemoTag>Fee rate is a configurable placeholder</DemoTag>
      </div>
    </Modal>
  )
}
