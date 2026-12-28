import { createClient as createSupabaseAdmin } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user || !user.email_confirmed_at || !user.email) {
    return NextResponse.json({ error: 'Sign in with a confirmed administrator account.' }, { status: 401 })
  }
  const adminEmail = process.env.MARKETPLACE_ADMIN_EMAIL?.trim().toLowerCase()
  if (!adminEmail || user.email.toLowerCase() !== adminEmail) {
    return NextResponse.json({ error: 'This account is not authorized for marketplace administration.' }, { status: 403 })
  }
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) return NextResponse.json({ error: 'Administrator provisioning is not configured.' }, { status: 503 })
  const privileged = createSupabaseAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { error } = await privileged.from('profiles').update({ role: 'admin' }).eq('id', user.id)
  if (error) return NextResponse.json({ error: 'Could not provision the administrator profile.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
