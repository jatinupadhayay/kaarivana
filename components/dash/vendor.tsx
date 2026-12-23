'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { BadgeIndianRupee, CheckCircle2, ClipboardList, Clock, Hammer, LayoutDashboard, LogOut, Package, Plus, ShieldCheck, Upload, XCircle } from 'lucide-react'
import { categories, CUSTOM_STAGES, getCategory, REJECTION_REASONS, type Product } from '@/lib/data'
import { useKV } from '@/lib/store'
import { btn, inputCls, inr } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { Badge, DemoTag, EmptyState, Field, Modal, StatusBadge, Tabs } from '@/components/kv/primitives'
import { Logo } from '@/components/kv/logo'
import { DashShell, PageTitle, Stat, Table } from '@/components/dash/shell'

function PublicFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-muted/40">
      <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 md:px-8">
        <Logo href="/vendor" sub="Artist portal" />
        <Link href="/" className="text-sm text-muted-foreground hover:text-primary">Back to shop</Link>
      </header>
      <main className="kv-fade-up mx-auto max-w-5xl px-4 py-12 md:px-6">{children}</main>
    </div>
  )
}

function VendorLanding() {
  return (
    <PublicFrame>
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">For artists & workshops</p>
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-balance md:text-5xl">Sell your craft. Take commissions. We handle the rest.</h1>
          <p className="leading-relaxed text-muted-foreground">Kaarivana verifies every artist. Apply once — after admin approval, list ready-made pieces and receive custom requests matched to your craft.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/vendor/apply" className={btn('primary', 'lg')}>Apply to sell</Link>
            <Link href="/vendor/login" className={btn('outline', 'lg')}>Approved artist login</Link>
          </div>
          <Link href="/vendor/status" className="text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline">Check application status</Link>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-muted">
          <Image src="/images/artisan-1.png" alt="An artisan at work in her workshop" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" priority />
        </div>
      </div>
    </PublicFrame>
  )
}

function VendorApply() {
  const router = useRouter()
  const submit = useKV((s) => s.submitApplication)
  const [f, setF] = useState({ name: '', owner: '', craft: '', location: '', email: '', phone: '' })
  const [cats, setCats] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [docs, setDocs] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.length < 3) er.name = 'Enter your studio or brand name'
    if (f.owner.length < 2) er.owner = 'Enter the owner name'
    if (f.craft.length < 3) er.craft = 'Describe your craft'
    if (f.location.length < 3) er.location = 'Enter your city and state'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email'
    if (!/^[6-9]\d{9}$/.test(f.phone)) er.phone = 'Enter a valid 10-digit mobile'
    if (!cats.length) er.cats = 'Pick at least one category'
    setErrors(er)
    if (Object.keys(er).length) return
    setLoading(true)
    setTimeout(() => { const id = submit({ ...f, categories: cats }); router.push(`/vendor/status?id=${id}`) }, 900)
  }
  const field = (k: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field label={label} htmlFor={`va-${k}`} error={errors[k]}>
      <input id={`va-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={!!errors[k]} className={inputCls} {...props} />
    </Field>
  )
  return (
    <PublicFrame>
      <form onSubmit={onSubmit} noValidate className="mx-auto flex max-w-2xl flex-col gap-6 rounded-2xl border border-border bg-card p-6 md:p-8">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Artist application</h1>
          <p className="mt-1 text-sm text-muted-foreground">Reviewed by the Kaarivana team. You’ll be notified of approval or rejection.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('name', 'Studio / brand name', { placeholder: 'Sutradhar Woodcraft' })}
          {field('owner', 'Owner name', { autoComplete: 'name' })}
          {field('craft', 'Primary craft', { placeholder: 'Channapatna lacquerware' })}
          {field('location', 'City, State')}
          {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {field('phone', 'Mobile', { inputMode: 'numeric', maxLength: 10 })}
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Categories you work in</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c.id} type="button" aria-pressed={cats.includes(c.id)} onClick={() => setCats((x) => (x.includes(c.id) ? x.filter((y) => y !== c.id) : [...x, c.id]))} className={cn('rounded-full border px-3 py-1.5 text-sm transition', cats.includes(c.id) ? 'border-primary bg-primary text-primary-foreground' : 'border-input hover:border-primary')}>{c.name}</button>
            ))}
          </div>
          {errors.cats && <p className="mt-1 text-xs text-destructive">{errors.cats}</p>}
        </fieldset>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-input p-4 text-sm transition hover:border-primary">
          <Upload className="size-5 text-primary" />
          <span className="flex-1">{docs.length ? docs.join(', ') : 'Upload portfolio photos or ID (optional)'}</span>
          <input type="file" multiple className="sr-only" onChange={(e) => setDocs(Array.from(e.target.files ?? []).map((x) => x.name))} />
        </label>
        <button disabled={loading} className={btn('primary', 'lg')}>{loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}Submit application</button>
      </form>
    </PublicFrame>
  )
}

function VendorStatus({ appId }: { appId?: string }) {
  const apps = useKV((s) => s.applications)
  const decide = useKV((s) => s.decideApplication)
  const login = useKV((s) => s.vendorLogin)
  const router = useRouter()
  const app = apps.find((a) => a.id === appId) ?? apps[0]
  if (!app) return <PublicFrame><EmptyState title="No application found" body="Apply first." action={<Link href="/vendor/apply" className={btn()}>Apply</Link>} /></PublicFrame>
  const Icon = app.status === 'approved' ? CheckCircle2 : app.status === 'rejected' ? XCircle : Clock
  return (
    <PublicFrame>
      <div className="mx-auto flex max-w-xl flex-col items-center gap-5 rounded-2xl border border-border bg-card p-8 text-center">
        <span className={cn('flex size-16 items-center justify-center rounded-full', app.status === 'approved' ? 'bg-success/15 text-success' : app.status === 'rejected' ? 'bg-destructive/10 text-destructive' : 'bg-gold/15 text-gold')}><Icon className="size-8" /></span>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">{app.status === 'pending' ? 'Application submitted — pending approval' : app.status === 'approved' ? 'You’re approved!' : 'Application not approved'}</h1>
        <p className="text-sm text-muted-foreground">{app.name} · {app.id} · submitted {app.submittedAt}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">{app.status === 'pending' ? 'Our team reviews applications for craft authenticity and quality. You’ll be notified once a decision is made.' : app.status === 'approved' ? 'You can now log in, list products and receive custom requests.' : 'You may reapply after 60 days with updated portfolio details. (Placeholder policy)'}</p>
        {app.adminTerms && <p className="w-full rounded-xl border border-border bg-muted/40 p-4 text-left text-sm"><span className="font-semibold">Message from Kaarivana:</span> {app.adminTerms}</p>}
        {app.status === 'approved' && <button onClick={() => { login(app.id); router.push('/vendor/dashboard') }} className={btn('primary')}>Log in to dashboard</button>}
        {app.status === 'pending' && (
          <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gold/50 bg-gold/5 p-4">
            <DemoTag>Prototype shortcut</DemoTag>
            <p className="text-xs text-muted-foreground">Normally decided in the admin panel.</p>
            <div className="flex gap-2">
              <Link href="/admin/vendors" className={btn('outline', 'sm')}>Open admin queue</Link>
              <button onClick={() => decide(app.id, 'approved')} className={btn('success', 'sm')}>Simulate approval</button>
              <button onClick={() => decide(app.id, 'rejected')} className={btn('danger', 'sm')}>Simulate rejection</button>
            </div>
          </div>
        )}
      </div>
    </PublicFrame>
  )
}

function VendorLogin() {
  const vendors = useKV((s) => s.vendors)
  const apps = useKV((s) => s.applications)
  const login = useKV((s) => s.vendorLogin)
  const router = useRouter()
  const [vid, setVid] = useState(vendors[0].id)
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  return (
    <PublicFrame>
      <form onSubmit={(e) => { e.preventDefault(); if (pw.length < 6) return setErr('Password must be 6+ characters'); login(vid); router.push('/vendor/dashboard') }} className="mx-auto flex max-w-md flex-col gap-5 rounded-2xl border border-border bg-card p-8">
        <span className="flex size-12 items-center justify-center rounded-xl bg-secondary/15 text-secondary"><ShieldCheck className="size-6" /></span>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Artist login</h1>
        <p className="text-sm text-muted-foreground">Only approved artists can sign in. <DemoTag>Simulated auth</DemoTag></p>
        <Field label="Approved account" htmlFor="vl">
          <select id="vl" value={vid} onChange={(e) => setVid(e.target.value)} className={inputCls}>
            {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </Field>
        <Field label="Password" htmlFor="vpw" hint="Any 6+ characters" error={err}><input id="vpw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} className={inputCls} /></Field>
        <button className={btn('primary', 'lg')}>Sign in</button>
        {apps.some((a) => a.status === 'pending') && <p className="text-xs text-muted-foreground">Pending applicants can’t sign in until approved.</p>}
      </form>
    </PublicFrame>
  )
}

function ProductForm({ initial, vendorId, onClose }: { initial?: Product; vendorId: string; onClose: () => void }) {
  const save = useKV((s) => s.saveProduct)
  const toast = useKV((s) => s.toast)
  const [f, setF] = useState({
    name: initial?.name ?? '',
    price: String(initial?.price ?? ''),
    categoryId: initial?.categoryId ?? categories[0].id,
    stock: String(initial?.stock ?? '5'),
    description: initial?.description ?? '',
    material: initial?.material ?? '',
    tags: initial?.tags.join(', ') ?? '',
    customizable: initial?.customizable ?? false,
    customOptions: initial?.customOptions.join(', ') ?? '',
    image: initial?.image ?? '',
    video: initial?.video ?? '',
  })
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState('')
  const submit = () => {
    if (f.name.trim().length < 3 || !Number.isSafeInteger(Number(f.price)) || Number(f.price) <= 0 || Number(f.price) > 5000000 || f.description.trim().length < 10) return setErr('Enter a product name, artist price from ₹1 to ₹50,00,000, and a description (10+ characters).')
    if (!f.image) return setErr('Upload at least one product image')
    save({
      id: initial?.id,
      name: f.name,
      price: Number(f.price),
      vendorId,
      categoryId: f.categoryId,
      image: f.image,
      video: f.video || undefined,
      stock: Number(f.stock) || 0,
      customizable: f.customizable,
      customOptions: f.customizable ? f.customOptions.split(',').map((x) => x.trim()).filter(Boolean) : [],
      description: f.description,
      tags: f.tags.split(',').map((x) => x.trim()).filter(Boolean),
      material: f.material,
    })
    toast({ title: initial ? 'Product updated' : 'Submitted for admin approval', body: initial ? 'Price changes need a separate revision request.' : 'It will go live once approved.', tone: 'success' })
    onClose()
  }
  return (
    <Modal wide open onClose={onClose} title={initial ? 'Edit product' : 'Add a new product'} footer={<><p className="mr-auto hidden text-xs text-muted-foreground sm:block">Your listing will be reviewed before it goes live.</p><button onClick={onClose} className={btn('ghost')}>Cancel</button><button onClick={submit} disabled={uploading} className={btn('primary')}>{initial ? 'Save changes' : 'Submit for approval'}</button></>}>
      <div className="flex flex-col gap-6">
        <div className="rounded-xl border border-primary/15 bg-primary/5 px-4 py-3">
          <p className="text-sm font-medium">Tell the story behind your craft</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">A clear photo and a thoughtful description help shoppers understand the care in every handmade piece.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col gap-3">
            <div>
              <h3 className="text-sm font-semibold">Product photo <span className="text-destructive">*</span></h3>
              <p className="mt-1 text-xs text-muted-foreground">Choose a bright, clear image of the finished piece.</p>
            </div>
            <label className="group relative flex min-h-64 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-input bg-muted/30 text-center transition hover:border-primary hover:bg-primary/5">
              {f.image ? (
                <>
                  <Image src={f.image} alt={`Preview of ${f.name || 'your product'}`} fill sizes="(min-width: 1024px) 300px, 100vw" className="object-cover" unoptimized={f.image.startsWith('data:')} />
                  <span className="absolute inset-x-3 bottom-3 rounded-lg bg-background/95 px-3 py-2 text-xs font-medium text-foreground shadow-sm">Click to replace photo</span>
                </>
              ) : (
                <span className="flex flex-col items-center gap-3 p-6">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"><Upload className="size-5" /></span>
                  <span className="text-sm font-medium">{uploading ? 'Preparing image…' : 'Choose product photo'}</span>
                  <span className="text-xs text-muted-foreground">JPG or PNG · clear, well-lit photos work best</span>
                </span>
              )}
              <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload product photo" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) { setErr('Choose a JPG, PNG or WebP image no larger than 10 MB.'); e.target.value = ''; return }; setUploading(true); const r = new FileReader(); r.onload = () => { setF((x) => ({ ...x, image: r.result as string })); setUploading(false); setErr('') }; r.onerror = () => { setErr('Could not read this image. Try another file.'); setUploading(false) }; r.readAsDataURL(file) }} />
            </label>
            <p className="text-xs leading-relaxed text-muted-foreground">Use an image that you own and that shows the item clearly. You can replace it any time before submitting.</p>
            <div className="flex flex-col gap-2 rounded-xl border border-border p-4">
              <label htmlFor="pf-video" className="text-sm font-medium">Product video <span className="font-normal text-muted-foreground">(optional)</span></label>
              <p className="text-xs text-muted-foreground">MP4 or WebM, up to 15 MB. Video is available in this prototype session only.</p>
              <input id="pf-video" type="file" accept="video/mp4,video/webm" disabled={uploading} onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                if (!['video/mp4', 'video/webm'].includes(file.type) || file.size > 15 * 1024 * 1024) {
                  setErr('Choose an MP4 or WebM video no larger than 15 MB.')
                  event.target.value = ''
                  return
                }
                setUploading(true)
                const reader = new FileReader()
                reader.onload = () => { setF((current) => ({ ...current, video: String(reader.result) })); setUploading(false); setErr('') }
                reader.onerror = () => { setErr('Could not read this video. Try another file.'); setUploading(false) }
                reader.readAsDataURL(file)
              }} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:font-medium file:text-primary" />
              {f.video && <div className="flex flex-col gap-2"><video src={f.video} controls preload="metadata" aria-label={`Video preview for ${f.name || 'product'}`} className="max-h-48 w-full rounded-lg bg-muted" /><button type="button" onClick={() => setF((current) => ({ ...current, video: '' }))} className={btn('ghost', 'sm', 'w-fit')}>Remove video</button></div>}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <section className="flex flex-col gap-4" aria-labelledby="product-details-heading">
              <div className="border-b border-border pb-2">
                <h3 id="product-details-heading" className="text-sm font-semibold">Product details</h3>
                <p className="mt-1 text-xs text-muted-foreground">Start with the essentials shoppers look for.</p>
              </div>
              <Field label="Product name" htmlFor="pf-n" hint="Use the name customers would search for."><input id="pf-n" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls} placeholder="e.g. Hand-thrown blue pottery vase" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Artist purchase price (₹)" htmlFor="pf-p" hint={initial ? 'Price changes need a revision request.' : 'The amount Kaarivana pays you if this listing is approved.'}><input id="pf-p" inputMode="numeric" disabled={!!initial} value={f.price} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, '') })} className={cn(inputCls, 'disabled:opacity-60')} placeholder="0" /></Field>
                <Field label="Available stock" htmlFor="pf-s" hint="Number of pieces ready to sell."><input id="pf-s" inputMode="numeric" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value.replace(/\D/g, '') })} className={inputCls} placeholder="5" /></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category" htmlFor="pf-c"><select id="pf-c" value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value })} className={inputCls}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
                <Field label="Material" htmlFor="pf-m"><input id="pf-m" value={f.material} onChange={(e) => setF({ ...f, material: e.target.value })} className={inputCls} placeholder="e.g. Brass, natural cotton" /></Field>
              </div>
            </section>
            <section className="flex flex-col gap-4" aria-labelledby="story-heading">
              <div className="border-b border-border pb-2">
                <h3 id="story-heading" className="text-sm font-semibold">Story & options</h3>
                <p className="mt-1 text-xs text-muted-foreground">Help customers imagine this piece in their home.</p>
              </div>
              <Field label="Description" htmlFor="pf-d" hint="Share how it is made, what makes it special, or how to care for it."><textarea id="pf-d" rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className={inputCls} placeholder="Made by hand in our studio using…" /></Field>
              <Field label="Search tags" htmlFor="pf-t" hint="Separate each tag with a comma."><input id="pf-t" value={f.tags} onChange={(e) => setF({ ...f, tags: e.target.value })} className={inputCls} placeholder="handmade, gift, festive" /></Field>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 transition hover:bg-muted/40">
                <input type="checkbox" checked={f.customizable} onChange={(e) => setF({ ...f, customizable: e.target.checked })} className="mt-0.5 size-4 accent-primary" />
                <span><span className="block text-sm font-medium">Offer customisation</span><span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">Let shoppers request personal touches for this product.</span></span>
              </label>
              {f.customizable && <Field label="Customisation options" htmlFor="pf-o" hint="Separate options with commas."><input id="pf-o" value={f.customOptions} onChange={(e) => setF({ ...f, customOptions: e.target.value })} className={inputCls} placeholder="Name engraving, colour choice" /></Field>}
            </section>
          </div>
        </div>
        {err && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{err}</p>}
      </div>
    </Modal>
  )
}

function VendorProducts({ vendorId }: { vendorId: string }) {
  const products = useKV((s) => s.products.filter((p) => p.vendorId === vendorId))
  const revisions = useKV((s) => s.priceRevisions)
  const { updateStock, requestPriceRevision, respondPriceRevision, toast } = useKV.getState()
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const [rev, setRev] = useState<Product | null>(null)
  const [newPrice, setNewPrice] = useState('')
  const [counterPrice, setCounterPrice] = useState<Record<string, string>>({})
  const [note, setNote] = useState('')
  return (
    <>
      <PageTitle title="Products" body="Enter your artist purchase price. Kaarivana sets the final customer selling price when approving a listing." action={<button onClick={() => setEditing('new')} className={btn('primary')}><Plus /> Add product</button>} />
      <Table head={['Product', 'Price', 'Stock', 'Customisation', 'Status', '']} empty={!products.length}>
        {products.map((p) => {
          const pr = revisions.find((r) => r.productId === p.id && ['pending', 'admin-countered', 'artist-countered'].includes(r.status))
          return (
            <tr key={p.id} className="align-middle">
              <td className="px-4 py-3"><div className="flex items-center gap-3"><Image src={p.image} alt="" width={40} height={40} className="size-10 rounded-lg object-cover" unoptimized={p.image.startsWith('data:')} /><span className="font-medium">{p.name}</span></div></td>
              <td className="px-4 py-3 tabular-nums">
                {inr(p.price)}
                {pr?.status === 'pending' && <span className="block text-xs text-gold">Requested: {inr(pr.newPrice)} · awaiting admin</span>}
                {pr?.status === 'artist-countered' && <span className="block text-xs text-gold">Your counter: {inr(pr.artistCounterPrice ?? 0)} · awaiting admin</span>}
                {pr?.status === 'admin-countered' && <div className="mt-2 flex min-w-52 flex-col gap-2 rounded-lg bg-muted/50 p-2 text-left">
                  <span className="text-xs">Kaarivana proposes {inr(pr.adminCounterPrice ?? 0)}{pr.adminTerms ? ` · ${pr.adminTerms}` : ''}</span>
                  <button onClick={() => { respondPriceRevision(pr.id, 'accepted'); toast({ title: 'Kaarivana price accepted', body: 'This is now the agreed artist purchase price.', tone: 'success' }) }} className={btn('success', 'sm')}>Accept proposal</button>
                  <label className="sr-only" htmlFor={`artist-counter-${pr.id}`}>Your counter price for {p.name}</label>
                  <input id={`artist-counter-${pr.id}`} inputMode="numeric" value={counterPrice[pr.id] ?? ''} onChange={(event) => setCounterPrice((current) => ({ ...current, [pr.id]: event.target.value.replace(/\\D/g, '') }))} className="h-9 rounded-lg border border-input bg-background px-2 text-sm" placeholder="Your counter price" />
                  <button onClick={() => { const value = Number(counterPrice[pr.id]); if (!Number.isSafeInteger(value) || value < 1) return toast({ title: 'Enter a valid counter price', tone: 'error' }); respondPriceRevision(pr.id, 'countered', value); toast({ title: 'Counter sent to Kaarivana', tone: 'info' }) }} className={btn('outline', 'sm')}>Send counter</button>
                  <button onClick={() => { respondPriceRevision(pr.id, 'rejected'); toast({ title: 'Price proposal declined', tone: 'info' }) }} className={btn('ghost', 'sm')}>Decline proposal</button>
                </div>}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                  <button onClick={() => updateStock(p.id, p.stock - 1)} className="size-7 rounded-md border border-input" aria-label={`Decrease stock of ${p.name}`}>−</button>
                  <span className={cn('w-8 text-center tabular-nums', p.stock === 0 && 'text-destructive')}>{p.stock}</span>
                  <button onClick={() => updateStock(p.id, p.stock + 1)} className="size-7 rounded-md border border-input" aria-label={`Increase stock of ${p.name}`}>+</button>
                </div>
              </td>
              <td className="px-4 py-3">{p.customizable ? <Badge tone="brand">{p.customOptions.length} options</Badge> : <Badge>Off</Badge>}</td>
              <td className="px-4 py-3"><StatusBadge status={p.status} label={p.status === 'approved' ? 'Live' : p.status === 'pending' ? 'Awaiting approval' : 'Rejected'} /></td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-1">
                  <button onClick={() => setEditing(p)} className={btn('ghost', 'sm')}>Edit</button>
                  <button onClick={() => { setRev(p); setNewPrice(String(p.price)); setNote('') }} disabled={!!pr || p.status !== 'approved'} className={btn('outline', 'sm')}>Revise price</button>
                </div>
              </td>
            </tr>
          )
        })}
      </Table>
      {editing && <ProductForm initial={editing === 'new' ? undefined : editing} vendorId={vendorId} onClose={() => setEditing(null)} />}
      <Modal open={!!rev} onClose={() => setRev(null)} title="Request price revision" footer={<><button onClick={() => setRev(null)} className={btn('ghost')}>Cancel</button><button onClick={() => { const n = Number(newPrice); if (!n || n === rev!.price) return toast({ title: 'Enter a different price', tone: 'error' }); requestPriceRevision(rev!.id, n, note || 'Cost update'); setRev(null); toast({ title: 'Price revision sent to admin', tone: 'info' }) }} className={btn('primary')}>Submit</button></>}>
        {rev && (
          <div className="flex flex-col gap-4">
            <p className="text-sm">Your artist purchase price for <strong>{rev.name}</strong> is {inr(rev.price)}. The customer price set by Kaarivana is managed separately.</p>
            <Field label="New price (₹)" htmlFor="np"><input id="np" inputMode="numeric" value={newPrice} onChange={(e) => setNewPrice(e.target.value.replace(/\D/g, ''))} className={inputCls} /></Field>
            <Field label="Reason" htmlFor="nn"><input id="nn" value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} placeholder="e.g. Raw material cost increase" /></Field>
          </div>
        )}
      </Modal>
    </>
  )
}

function VendorRequests({ vendorId }: { vendorId: string }) {
  const vendor = useKV((s) => s.vendors.find((v) => v.id === vendorId))!
  const requests = useKV((s) => s.requests)
  const { artistAccept, artistReject, toast } = useKV.getState()
  const [rejecting, setRejecting] = useState<string | null>(null)
  const [reason, setReason] = useState<string>(REJECTION_REASONS[0])
  const incoming = requests.filter((r) => r.status === 'open' && vendor.categories.includes(r.categoryId) && !r.responses.some((x) => x.vendorId === vendorId))
  const accepted = requests.filter((r) => r.status === 'locked' && r.artistId === vendorId)
  const declined = requests.filter((r) => vendor.categories.includes(r.categoryId) && r.responses.some((x) => x.vendorId === vendorId && x.decision === 'rejected'))
  const closed = requests.filter((r) => vendor.categories.includes(r.categoryId) && r.status === 'locked' && r.artistId !== vendorId)
  return (
    <>
      <PageTitle title="Incoming custom requests" body={`Matched to your categories: ${vendor.categories.map((c) => getCategory(c)?.name).join(', ')}. First valid acceptance wins.`} />
      {accepted.length > 0 && (
        <section className="mb-8 flex flex-col gap-3" aria-labelledby="accepted-requests-heading">
          <h2 id="accepted-requests-heading" className="font-serif text-xl font-semibold">Accepted by you</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {accepted.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-secondary/30 bg-secondary/5 p-4">
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:justify-between sm:gap-3"><h3 className="font-medium">{r.title}</h3><StatusBadge status={r.paid ? 'approved' : 'pending'} label={r.paid ? 'Paid · in production' : 'Awaiting customer payment'} /></div>
                <p className="text-sm text-muted-foreground">{inr(r.offeredPrice)} · Customer contact details stay private.</p>
                <Link href="/vendor/orders" className={btn('outline', 'sm', 'w-fit')}>Open orders</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {incoming.length === 0 ? <EmptyState title="No open requests" body="New requests matching your craft will appear here." /> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {incoming.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div><p className="font-mono text-xs text-muted-foreground">{r.id}</p><h2 className="font-serif text-lg font-semibold">{r.title}</h2></div>
                <span className="font-serif text-2xl font-semibold text-primary">{inr(r.offeredPrice)}</span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{r.description}</p>
              <div className="flex gap-2">{r.refs.map((x, i) => <Image key={i} src={x} alt={`Reference ${i + 1}`} width={56} height={56} className="size-14 rounded-lg object-cover" unoptimized={x.startsWith('data:')} />)}</div>
              <p className="text-xs text-muted-foreground">Deliver by {r.deadline} · Customer details hidden</p>
              <div className="mt-auto flex gap-2">
                <button onClick={() => { const ok = artistAccept(r.id, vendorId); toast(ok ? { title: 'Request accepted — order locked to you', tone: 'success' } : { title: 'Too late — another artist already accepted', tone: 'error' }) }} className={btn('success', 'md', 'flex-1')}>Accept {inr(r.offeredPrice)}</button>
                <button onClick={() => setRejecting(r.id)} className={btn('danger', 'md', 'flex-1')}>Reject</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {closed.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-3 font-serif text-xl font-semibold">Closed to you</h2>
          <ul className="flex flex-col gap-2">{closed.map((r) => <li key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-sm"><span>{r.title}</span><Badge>Locked by another artist</Badge></li>)}</ul>
        </div>
      )}
      {declined.length > 0 && (
        <section className="mt-10" aria-labelledby="declined-requests-heading">
          <h2 id="declined-requests-heading" className="mb-3 font-serif text-xl font-semibold">Your response history</h2>
          <ul className="flex flex-col gap-2">{declined.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-sm"><span className="min-w-0 flex-1">{r.title}</span><StatusBadge status={r.status === 'cancelled' ? 'cancelled' : 'rejected'} label={r.status === 'cancelled' ? 'Request closed' : 'You declined'} /></li>)}</ul>
        </section>
      )}
      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Reject request" footer={<><button onClick={() => setRejecting(null)} className={btn('ghost')}>Cancel</button><button onClick={() => { artistReject(rejecting!, vendorId, reason); setRejecting(null); toast({ title: 'Request declined', tone: 'info' }) }} className={btn('danger')}>Confirm rejection</button></>}>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm">Why are you declining? Pricing reasons prompt the customer to raise their offer.</legend>
          {REJECTION_REASONS.map((r) => (
            <label key={r} className={cn('flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm', reason === r ? 'border-primary bg-primary/5' : 'border-border')}>
              <input type="radio" name="rr" checked={reason === r} onChange={() => setReason(r)} className="accent-primary" />{r}
            </label>
          ))}
        </fieldset>
      </Modal>
    </>
  )
}

function VendorOrders({ vendorId }: { vendorId: string }) {
  const orders = useKV((s) => s.orders.filter((o) => o.vendorId === vendorId))
  const requests = useKV((s) => s.requests.filter((r) => r.artistId === vendorId))
  const { advanceOrder, advanceCustom, decideChange } = useKV.getState()
  const [tab, setTab] = useState<'active' | 'done'>('active')
  const isDone = (o: (typeof orders)[number]) => o.cancelled || o.stage === (o.kind === 'ready' ? 5 : 6)
  const list = orders.filter((o) => (tab === 'done' ? isDone(o) : !isDone(o)))
  return (
    <>
      <PageTitle title="Orders" body="Only your own orders are shown. Customer contact details are managed by Kaarivana." />
      <Tabs className="mb-6" value={tab} onChange={setTab} tabs={[{ value: 'active', label: 'Active', count: orders.filter((o) => !isDone(o)).length }, { value: 'done', label: 'Completed & history' }]} />
      {requests.filter((r) => r.status === 'locked' && !r.paid).map((r) => (
        <div key={r.id} className="mb-4 flex items-center gap-3 rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm"><Clock className="size-4 text-gold" /> {r.title} — accepted, awaiting customer prepayment</div>
      ))}
      {list.length === 0 ? <EmptyState title="No orders" body="Orders will appear here." /> : (
        <ul className="flex flex-col gap-4">
          {list.map((o) => {
            const req = requests.find((r) => r.id === o.customRequestId)
            const stages = o.kind === 'ready' ? ['Placed', 'Accepted', 'Processing', 'Pickup scheduled', 'Out for delivery', 'Delivered'] : CUSTOM_STAGES
            return (
              <li key={o.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm">{o.id}</span>
                  <Badge tone="info">{o.kind === 'ready' ? 'Ready-made' : 'Custom'}</Badge>
                  <span className="flex-1 font-medium">{o.items[0].name}</span>
                  <span className="tabular-nums">{inr(o.total)}</span>
                  {o.cancelled ? <Badge tone="danger">Cancelled</Badge> : <Badge tone="brand">{stages[o.stage]}</Badge>}
                </div>
                <div className="flex gap-1" aria-hidden="true">{stages.map((s, i) => <span key={s} className={cn('h-1.5 flex-1 rounded-full transition-colors duration-500', i <= o.stage ? 'bg-secondary' : 'bg-border')} />)}</div>
                {req && req.changes.length > 0 && (
                  <div className="flex flex-col gap-2 rounded-xl bg-muted/60 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Change requests ({req.changes.length}/3)</p>
                    {req.changes.map((c) => (
                      <div key={c.id} className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="flex-1">{c.text}</span>
                        {c.status === 'pending' ? (
                          <><button onClick={() => decideChange(req.id, c.id, 'accepted')} className={btn('success', 'sm')}>Approve</button><button onClick={() => decideChange(req.id, c.id, 'rejected')} className={btn('danger', 'sm')}>Reject</button></>
                        ) : <StatusBadge status={c.status} />}
                      </div>
                    ))}
                  </div>
                )}
                {!isDone(o) && (
                  <button onClick={() => (o.customRequestId ? advanceCustom(o.customRequestId) : advanceOrder(o.id))} className={btn('outline', 'sm', 'w-fit')}>
                    <Hammer /> Mark “{stages[o.stage + 1]}”
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

function VendorOverview({ vendorId }: { vendorId: string }) {
  const s = useKV()
  const vendor = s.vendors.find((v) => v.id === vendorId)!
  const products = s.products.filter((p) => p.vendorId === vendorId)
  const orders = s.orders.filter((o) => o.vendorId === vendorId)
  const pendingReq = s.requests.filter((r) => r.status === 'open' && vendor.categories.includes(r.categoryId) && !r.responses.some((x) => x.vendorId === vendorId))
  const sales = orders.filter((o) => !o.cancelled).reduce((a, o) => a + o.total, 0)
  const payouts = s.payouts.filter((p) => p.vendorId === vendorId)
  return (
    <>
      <PageTitle title={`Namaste, ${vendor.name}`} body={`${vendor.craft} · ${vendor.location}`} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Live products" value={products.filter((p) => p.status === 'approved').length} hint={`${products.filter((p) => p.status === 'pending').length} awaiting approval`} />
        <Stat label="Active orders" value={orders.filter((o) => !o.cancelled && o.stage < (o.kind === 'ready' ? 5 : 6)).length} />
        <Stat label="Sales (all time)" value={inr(sales)} />
        <Stat label="Open requests" value={pendingReq.length} hint="Matching your craft" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-serif text-lg font-semibold">New custom requests</h2><Link href="/vendor/requests" className="text-sm text-primary">View all</Link></div>
          {pendingReq.length === 0 ? <p className="text-sm text-muted-foreground">You’re all caught up.</p> : <ul className="flex flex-col gap-2">{pendingReq.slice(0, 3).map((r) => <li key={r.id} className="flex justify-between text-sm"><span>{r.title}</span><span className="font-medium">{inr(r.offeredPrice)}</span></li>)}</ul>}
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-3 font-serif text-lg font-semibold">Payouts</h2>
          {payouts.length === 0 ? <p className="text-sm text-muted-foreground">No payouts yet. Admin manages payouts.</p> : <ul className="flex flex-col gap-2">{payouts.map((p) => <li key={p.id} className="flex items-center justify-between text-sm"><span>{p.period}</span><span className="flex items-center gap-2">{inr(p.amount)} <StatusBadge status={p.status} /></span></li>)}</ul>}
        </div>
      </div>
    </>
  )
}

export function VendorPortal({ section, query }: { section?: string; query?: string }) {
  const vendorId = useKV((s) => s.currentVendorId)
  const logout = useKV((s) => s.vendorLogout)
  const vendor = useKV((s) => s.vendors.find((v) => v.id === vendorId))
  const requestsCount = useKV((s) => (vendor ? s.requests.filter((r) => r.status === 'open' && vendor.categories.includes(r.categoryId) && !r.responses.some((x) => x.vendorId === vendor.id)).length : 0))
  const router = useRouter()

  if (section === 'apply') return <VendorApply />
  if (section === 'status') return <VendorStatus appId={query} />
  if (section === 'login') return <VendorLogin />
  if (!vendor) return <VendorLanding />

  return (
    <DashShell
      audience="vendor"
      label="Artist portal"
      nav={[
        { href: '/vendor/dashboard', label: 'Overview', icon: LayoutDashboard },
        { href: '/vendor/products', label: 'Products & stock', icon: Package },
        { href: '/vendor/requests', label: 'Custom requests', icon: ClipboardList, count: requestsCount },
        { href: '/vendor/orders', label: 'Orders', icon: BadgeIndianRupee },
      ]}
      footer={
        <div className="flex items-center gap-3 rounded-xl bg-muted p-3">
          <Image src={vendor.image} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
          <span className="flex-1 truncate text-sm font-medium">{vendor.name}</span>
          <button onClick={() => { logout(); router.push('/vendor') }} className="rounded-lg p-1.5 hover:bg-card" aria-label="Log out"><LogOut className="size-4" /></button>
        </div>
      }
    >
      {section === 'products' ? <VendorProducts vendorId={vendor.id} /> : section === 'requests' ? <VendorRequests vendorId={vendor.id} /> : section === 'orders' ? <VendorOrders vendorId={vendor.id} /> : <VendorOverview vendorId={vendor.id} />}
    </DashShell>
  )
}
