'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { ArrowLeft, KeyRound, Store } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { btn, inputCls } from '@/lib/ui'
import { Field } from '@/components/kv/primitives'

export function MarketplaceAuth({ role, mode = 'login' }: { role: 'vendor' | 'admin'; mode?: 'login' | 'signup' }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const isAdmin = role === 'admin'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    const supabase = createClient()
    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email: email.trim(), password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
          data: { display_name: name.trim() },
        },
      })
      setBusy(false)
      setMessage(error ? authMessage(error.message) : 'Check your email to confirm your account, then sign in. Your vendor profile is created securely after registration.')
      return
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error || !data.user) {
      setBusy(false)
      setMessage(error ? authMessage(error.message) : 'Sign in could not be completed.')
      return
    }
    let destination = '/vendor/products'
    if (isAdmin) {
      const bootstrap = await fetch('/api/admin/bootstrap', { method: 'POST' })
      if (!bootstrap.ok) {
        const result = await bootstrap.json().catch(() => null)
        await supabase.auth.signOut()
        setBusy(false)
        setMessage(result?.error ?? 'This account is not authorized for administration.')
        return
      }
      destination = '/admin/products'
    } else {
      const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
      if (profileError || profile?.role !== 'vendor') {
        await supabase.auth.signOut()
        setBusy(false)
        setMessage('This account does not have vendor access. Contact the marketplace team.')
        return
      }
    }
    router.replace(destination)
    router.refresh()
  }

  return (
    <main className="min-h-dvh bg-background px-4 py-10 text-foreground">
      <div className="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center">
        <Link href={isAdmin ? '/admin' : '/vendor'} className="mb-8 inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Back to Kaarivana</Link>
        <div className="mb-7 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">{isAdmin ? <KeyRound className="size-6" /> : <Store className="size-6" />}</div>
        <h1 className="font-serif text-3xl font-semibold">{isAdmin ? 'Marketplace administration' : mode === 'signup' ? 'Create your artist account' : 'Artist sign in'}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{isAdmin ? 'Use the email configured for the marketplace administrator. New admin access is provisioned only for that confirmed account.' : mode === 'signup' ? 'Create an account to list your work. Confirm your email before signing in.' : 'Sign in to manage your listings and review purchase-price discussions.'}</p>
        <form onSubmit={submit} className="mt-7 flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
          {mode === 'signup' && <Field label="Display name" htmlFor="marketplace-name"><input id="marketplace-name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className={inputCls} autoComplete="name" /></Field>}
          <Field label="Email address" htmlFor="marketplace-email"><input id="marketplace-email" required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className={inputCls} autoComplete="email" /></Field>
          <Field label="Password" htmlFor="marketplace-password" hint={mode === 'signup' ? 'Use at least 8 characters.' : undefined}><input id="marketplace-password" required type="password" minLength={mode === 'signup' ? 8 : 1} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} className={inputCls} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></Field>
          {message && <p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm leading-relaxed">{message}</p>}
          <button disabled={busy} className={btn('primary', 'lg')}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
        </form>
        {!isAdmin && <p className="mt-5 text-center text-sm text-muted-foreground">{mode === 'signup' ? 'Already have an account?' : 'New to Kaarivana?'}{' '}<Link className="font-medium text-primary underline-offset-4 hover:underline" href={mode === 'signup' ? '/vendor/login' : '/vendor/signup'}>{mode === 'signup' ? 'Sign in' : 'Create vendor account'}</Link></p>}
      </div>
    </main>
  )
}

function authMessage(raw: string) {
  const text = raw.toLowerCase()
  if (text.includes('invalid login credentials') || text.includes('already registered') || text.includes('user already registered')) return 'Invalid email or password.'
  if (text.includes('email not confirmed')) return 'Confirm your email using the link we sent, then sign in.'
  if (text.includes('password') && (text.includes('weak') || text.includes('least'))) return 'Choose a stronger password that meets the password requirements.'
  if (text.includes('rate limit') || text.includes('too many')) return 'Too many attempts. Please wait a little and try again.'
  return 'Authentication is temporarily unavailable. Please try again.'
}
