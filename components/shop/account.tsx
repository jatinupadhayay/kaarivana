'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Bell, LogOut, MapPin, Package, Search, Star, Truck } from 'lucide-react'
import { CUSTOM_STAGES, READY_STAGES } from '@/lib/data'
import { useKV, type Order } from '@/lib/store'
import { btn, inputCls, inr } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { Badge, DemoTag, EmptyState, Field, StatusBadge, Tabs, Timeline } from '@/components/kv/primitives'
import { ProductCard } from '@/components/kv/product-card'
import { CancelModal } from '@/components/shop/custom'
import { createClient } from '@/lib/supabase/client'

export function AuthCard() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address')
    if (password.length < 8) return setError('Password must be at least 8 characters')
    if (mode === 'signup' && name.trim().length < 2) return setError('Enter your name')

    setError('')
    setNotice('')
    setLoading(true)
    const supabase = createClient()

    if (mode === 'signup') {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
          data: { display_name: name.trim() },
        },
      })

      setLoading(false)
      if (authError) {
        setError(authError.message.toLowerCase().includes('password')
          ? 'Choose a stronger password and try again.'
          : 'Unable to create the account with those details. Try logging in or use another email.')
        return
      }
      if (data.session) {
        router.replace('/account')
        router.refresh()
      } else {
        setNotice('Check your inbox for a confirmation link. You can sign in after confirming your email.')
      }
      return
    }

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setLoading(false)
    if (authError) {
      const message = authError.message.toLowerCase()
      if (message.includes('confirm') || message.includes('not confirmed')) {
        setError('Confirm your email using the link we sent before signing in.')
      } else if (message.includes('rate') || message.includes('too many')) {
        setError('Too many attempts. Wait a little and try again.')
      } else {
        setError('Invalid email or password.')
      }
      return
    }

    router.replace('/account')
    router.refresh()
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 md:grid-cols-2 md:px-6">
      <div className="relative hidden overflow-hidden rounded-[2rem] bg-muted md:block">
        <Image src="/images/textiles.png" alt="" fill sizes="50vw" className="object-cover" />
      </div>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5 py-4">
        <p className="w-fit text-xs font-medium uppercase tracking-[0.16em] text-primary">Your Kaarivana account</p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <Tabs tabs={[{ value: 'login', label: 'Log in' }, { value: 'signup', label: 'Sign up' }]} value={mode} onChange={(value) => { setMode(value); setError(''); setNotice('') }} />
        {mode === 'signup' && <Field label="Full name" htmlFor="nm"><input id="nm" value={name} onChange={(event) => setName(event.target.value)} className={inputCls} autoComplete="name" required minLength={2} /></Field>}
        <Field label="Email" htmlFor="em"><input id="em" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputCls} autoComplete="email" required /></Field>
        <Field label="Password" htmlFor="pw" hint="Use at least 8 characters"><input id="pw" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputCls} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={8} /></Field>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="text-sm text-secondary">{notice}</p>}
        <button disabled={loading} className={btn('primary', 'lg')}>{loading && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}{mode === 'login' ? 'Log in' : 'Create account'}</button>
        <Link href="/track" className="text-center text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline">Track an order as a guest</Link>
      </form>
    </div>
  )
}

type Tab = 'overview' | 'orders' | 'custom' | 'wishlist' | 'profile' | 'notifications'

function OrderRow({ o }: { o: Order }) {
  const stages = o.kind === 'ready' ? READY_STAGES : CUSTOM_STAGES
  return (
    <li>
      <Link href={`/account/orders/${o.id}`} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted"><Image src={o.items[0].image} alt="" fill sizes="64px" className="object-cover" /></div>
        <div className="flex flex-1 flex-col gap-1">
          <p className="line-clamp-1 font-medium">{o.items[0].name}{o.items.length > 1 && ` + ${o.items.length - 1} more`}</p>
          <p className="font-mono text-xs text-muted-foreground">{o.id} · {o.createdAt}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="font-semibold tabular-nums">{inr(o.total)}</span>
          {o.cancelled ? <Badge tone="danger">Cancelled</Badge> : <Badge tone={o.stage === stages.length - 1 ? 'success' : 'brand'}>{stages[o.stage]}</Badge>}
        </div>
      </Link>
    </li>
  )
}

export function AccountDashboard({ identity }: { identity: { name: string; email: string } | null }) {
  const router = useRouter()
  const params = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'overview'
  const s = useKV()
  const [kind, setKind] = useState<'ready' | 'custom'>('ready')
  const [newAddr, setNewAddr] = useState('')
  if (!identity) return <AuthCard />
  const notices = s.notices.filter((n) => n.to === 'customer')
  const wish = s.products.filter((p) => s.wishlist.includes(p.id))
  const setTab = (t: Tab) => router.replace(`/account?tab=${t}`, { scroll: false })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-sm text-muted-foreground">Namaste,</p>
          <h1 className="font-serif text-4xl font-semibold tracking-tight">{identity.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{identity.email}</p>
        </div>
        <button onClick={async () => { await createClient().auth.signOut(); router.refresh() }} className={btn('ghost', 'sm')}><LogOut /> Log out</button>
      </div>
      <Tabs
        className="mt-6"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'overview', label: 'Overview' },
          { value: 'orders', label: 'Orders', count: s.orders.length },
          { value: 'custom', label: 'Custom requests', count: s.requests.length },
          { value: 'wishlist', label: 'Wishlist', count: s.wishlist.length },
          { value: 'profile', label: 'Profile & addresses' },
          { value: 'notifications', label: 'Notifications', count: notices.filter((n) => !n.read).length },
        ]}
      />
      <div key={tab} className="kv-fade-up mt-8">
        {tab === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              { label: 'Active orders', value: s.orders.filter((o) => !o.cancelled && o.stage < (o.kind === 'ready' ? 5 : 6)).length, icon: Package, t: 'orders' as Tab },
              { label: 'Open custom requests', value: s.requests.filter((r) => r.status !== 'cancelled' && r.stage < 6).length, icon: Star, t: 'custom' as Tab },
              { label: 'Unread notifications', value: notices.filter((n) => !n.read).length, icon: Bell, t: 'notifications' as Tab },
            ].map((c) => (
              <button key={c.label} onClick={() => setTab(c.t)} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left transition hover:border-primary">
                <c.icon className="size-6 text-primary" />
                <span className="flex-1 text-sm text-muted-foreground">{c.label}</span>
                <span className="font-serif text-3xl font-semibold">{c.value}</span>
              </button>
            ))}
            <div className="lg:col-span-2">
              <h2 className="mb-3 font-serif text-xl font-semibold">Recent orders</h2>
              <ul className="flex flex-col gap-3">{s.orders.slice(0, 3).map((o) => <OrderRow key={o.id} o={o} />)}</ul>
            </div>
            <div>
              <h2 className="mb-3 font-serif text-xl font-semibold">Latest updates</h2>
              <ul className="flex flex-col gap-2">{notices.slice(0, 4).map((n) => <li key={n.id} className="rounded-xl bg-muted/60 p-3 text-sm"><p className="font-medium">{n.title}</p><p className="text-xs text-muted-foreground">{n.time}</p></li>)}</ul>
            </div>
          </div>
        )}
        {tab === 'orders' && (
          <div className="flex flex-col gap-4">
            <Tabs value={kind} onChange={setKind} tabs={[{ value: 'ready', label: 'Ready-made' }, { value: 'custom', label: 'Custom' }]} />
            {s.orders.filter((o) => o.kind === kind).length === 0 ? <EmptyState title="No orders yet" body="Your orders will appear here." /> : <ul className="flex flex-col gap-3">{s.orders.filter((o) => o.kind === kind).map((o) => <OrderRow key={o.id} o={o} />)}</ul>}
          </div>
        )}
        {tab === 'custom' && (
          <div className="flex flex-col gap-3">
            <Link href="/custom" className={btn('primary', 'md', 'w-fit')}>New custom request</Link>
            <ul className="flex flex-col gap-3">
              {s.requests.map((r) => (
                <li key={r.id}>
                  <Link href={`/custom/${r.id}`} className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4 transition hover:shadow-md">
                    <div className="flex-1"><p className="font-medium">{r.title}</p><p className="font-mono text-xs text-muted-foreground">{r.id} · {r.createdAt}</p></div>
                    <span className="tabular-nums">{inr(r.offeredPrice)}</span>
                    {r.status === 'cancelled' ? <StatusBadge status="cancelled" /> : <Badge tone="brand">{CUSTOM_STAGES[r.stage]}</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {tab === 'wishlist' && (wish.length === 0 ? <EmptyState title="Your wishlist is empty" body="Tap the heart on any product to save it." action={<Link href="/shop" className={btn()}>Browse</Link>} /> : <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">{wish.map((p) => <ProductCard key={p.id} product={p} />)}</div>)}
        {tab === 'profile' && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
              <h2 className="font-serif text-xl font-semibold">Profile</h2>
              <Field label="Name" htmlFor="pn"><input id="pn" defaultValue={identity.name} className={inputCls} /></Field>
              <Field label="Email" htmlFor="pe"><input id="pe" defaultValue={identity.email} className={inputCls} readOnly /></Field>
              <Field label="Mobile" htmlFor="pm"><input id="pm" defaultValue={s.customer.phone} className={inputCls} /></Field>
              <button onClick={() => s.toast({ title: 'Profile saved', tone: 'success' })} className={btn('primary', 'md', 'w-fit')}>Save</button>
            </div>
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
              <h2 className="font-serif text-xl font-semibold">Saved addresses</h2>
              <ul className="flex flex-col gap-2">{s.addresses.map((a) => <li key={a.id} className="flex gap-3 rounded-xl bg-muted/60 p-3 text-sm"><MapPin className="size-4 shrink-0 text-primary" /><span><span className="font-medium">{a.label}</span><br />{a.line}</span></li>)}</ul>
              <form onSubmit={(e) => { e.preventDefault(); if (newAddr.length < 15) return s.toast({ title: 'Enter a complete address', tone: 'error' }); useKV.setState((st) => ({ addresses: [...st.addresses, { id: `a${Date.now()}`, label: 'Other', line: newAddr }] })); setNewAddr(''); s.toast({ title: 'Address added', tone: 'success' }) }} className="flex gap-2">
                <label htmlFor="na" className="sr-only">New address</label>
                <input id="na" value={newAddr} onChange={(e) => setNewAddr(e.target.value)} className={inputCls} placeholder="Add a new address" />
                <button className={btn('outline', 'md', 'shrink-0')}>Add</button>
              </form>
            </div>
          </div>
        )}
        {tab === 'notifications' && (
          <div className="flex flex-col gap-3">
            <button onClick={() => s.markRead('customer')} className={btn('ghost', 'sm', 'w-fit')}>Mark all as read</button>
            <ul className="flex flex-col gap-2">
              {notices.map((n) => (
                <li key={n.id}>
                  <Link href={n.href ?? '#'} className={cn('flex gap-3 rounded-xl border p-4 transition hover:shadow-sm', n.read ? 'border-border bg-card' : 'border-primary/30 bg-primary/5')}>
                    <Bell className={cn('mt-0.5 size-4 shrink-0', n.read ? 'text-muted-foreground' : 'text-primary')} />
                    <span className="flex-1"><span className="block text-sm font-medium">{n.title}</span><span className="text-sm text-muted-foreground">{n.body}</span></span>
                    <span className="text-xs text-muted-foreground">{n.time}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export function OrderDetail({ id, guest }: { id: string; guest?: boolean }) {
  const order = useKV((s) => s.orders.find((o) => o.id === id))
  const req = useKV((s) => s.requests.find((r) => r.id === order?.customRequestId))
  const cancellation = useKV((s) => s.cancellations.find((c) => c.orderId === id))
  const { advanceOrder, advanceCustom, submitReview, requestCancellation, toast } = useKV.getState()
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason] = useState('')
  if (!order) return <div className="mx-auto max-w-3xl px-6 py-20"><EmptyState title="Order not found" body="Check the order ID." /></div>
  const stages = order.kind === 'ready' ? READY_STAGES : CUSTOM_STAGES
  const delivered = order.stage === stages.length - 1
  const shipping = order.kind === 'ready' ? order.stage >= 3 : order.stage >= 5
  const advance = () => (order.customRequestId ? advanceCustom(order.customRequestId) : advanceOrder(order.id))

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      {!guest && <Link href="/account?tab=orders" className="text-sm text-muted-foreground hover:text-primary">← All orders</Link>}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Order {order.id}</h1>
        <Badge tone="info">{order.kind === 'ready' ? 'Ready-made' : 'Custom'}</Badge>
        <Badge>{order.payment === 'cod' ? 'Cash on Delivery' : 'Prepaid'}</Badge>
        {order.cancelled && <Badge tone="danger">Cancelled</Badge>}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-5 flex items-center justify-between gap-2"><h2 className="font-serif text-xl font-semibold">Tracking</h2><DemoTag>Shiprocket-ready placeholder</DemoTag></div>
            <Timeline stages={stages} current={order.stage} cancelled={order.cancelled} />
            <dl className="mt-2 grid gap-3 rounded-xl bg-muted/60 p-4 text-sm sm:grid-cols-3">
              <div><dt className="text-muted-foreground">Courier</dt><dd className="font-medium">{shipping ? 'Assigned via Shiprocket' : 'Not yet assigned'}</dd></div>
              <div><dt className="text-muted-foreground">Tracking ID</dt><dd className="font-mono">{shipping ? order.trackingId : '—'}</dd></div>
              <div><dt className="text-muted-foreground">Est. delivery</dt><dd className="font-medium">{delivered ? 'Delivered' : '3–5 days after pickup'}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">Status updates come from the courier at each checkpoint. Live GPS location is not shown.</p>
            {!order.cancelled && !delivered && <button onClick={advance} className={btn('outline', 'sm', 'mt-4')}><Truck /> Simulate next courier update</button>}
          </section>

          {delivered && !order.cancelled && !guest && (
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="mb-1 font-serif text-xl font-semibold">Rate & review</h2>
              {order.reviewed ? (
                <p className="text-sm text-secondary">Thanks — your review is published.</p>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); if (!rating) return toast({ title: 'Choose a star rating', tone: 'error' }); submitReview(order.id, rating, text) }} className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">Only verified, delivered buyers can review.</p>
                  <div className="flex gap-1" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)} className="transition hover:scale-110 active:scale-90">
                        <Star className={cn('size-8', n <= rating ? 'fill-gold text-gold' : 'text-border')} />
                      </button>
                    ))}
                  </div>
                  <label htmlFor="rv" className="sr-only">Review</label>
                  <textarea id="rv" rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} className={inputCls} placeholder="What did you love about this piece?" />
                  <button className={btn('primary', 'md', 'w-fit')}>Submit review</button>
                </form>
              )}
            </section>
          )}
        </div>
        <aside className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-serif text-lg font-semibold">Items</h2>
            {order.items.map((i) => (
              <div key={i.name} className="flex items-center gap-3 text-sm">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted"><Image src={i.image} alt="" fill sizes="56px" className="object-cover" /></div>
                <span className="flex-1">{i.name} × {i.qty}{i.customization && <span className="block text-xs text-muted-foreground">{i.customization}</span>}</span>
                <span className="tabular-nums">{inr(i.price * i.qty)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-border pt-3 font-semibold"><span>Total</span><span>{inr(order.total)}</span></div>
          </div>
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-6 text-sm">
            <h2 className="font-serif text-lg font-semibold">Delivery to</h2>
            <p className="text-muted-foreground">{order.address}</p>
            <p className="text-muted-foreground">+91 {order.mobile}</p>
          </div>
          {!guest && !order.cancelled && (
            <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-6">
              {cancellation ? (
                <><p className="text-sm font-medium">Cancellation / return</p><StatusBadge status={cancellation.status} label={`Request ${cancellation.status}`} /></>
              ) : order.kind === 'ready' ? (
                <button onClick={() => setCancelOpen(true)} className={btn('outline', 'sm')}>{delivered ? 'Request return' : 'Cancel order'}</button>
              ) : (
                <Link href={`/custom/${order.customRequestId}`} className={btn('outline', 'sm')}>Manage custom request</Link>
              )}
            </div>
          )}
        </aside>
      </div>
      <CancelModal ready open={cancelOpen} onClose={() => setCancelOpen(false)} stage={req?.stage ?? order.stage} total={order.total} reason={reason} setReason={setReason} onConfirm={() => { requestCancellation(order.id, reason || 'Changed my mind'); setCancelOpen(false); toast({ title: 'Request submitted for admin review', tone: 'info' }) }} />
    </div>
  )
}

export function GuestTrack() {
  const orders = useKV((s) => s.orders)
  const [id, setId] = useState('')
  const [mobile, setMobile] = useState('')
  const [found, setFound] = useState<string | null>(null)
  const [error, setError] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const o = orders.find((x) => x.id.toLowerCase() === id.trim().toLowerCase() && x.mobile === mobile.trim())
    if (!o) { setFound(null); setError('No order matches that ID and mobile number.'); return }
    setError('')
    setFound(o.id)
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <div className="mx-auto max-w-xl">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">Track your order</h1>
        <p className="mt-2 text-muted-foreground">No account needed — use your order ID and the mobile number used at checkout.</p>
        <form onSubmit={submit} className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-end">
          <Field label="Order ID" htmlFor="oid"><input id="oid" value={id} onChange={(e) => setId(e.target.value)} className={inputCls} placeholder="KV-24817" /></Field>
          <Field label="Mobile" htmlFor="omob"><input id="omob" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))} className={inputCls} placeholder="9876543210" /></Field>
          <button className={btn('primary', 'md', 'shrink-0')}><Search /> Track</button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
        <p className="mt-3 text-xs text-muted-foreground">Demo: try <span className="font-mono">KV-24817</span> with <span className="font-mono">9876543210</span>.</p>
      </div>
      {found && <OrderDetail id={found} guest />}
    </div>
  )
}
