import { Suspense } from 'react'
import { AccountDashboard } from '@/components/shop/account'
import { createClient } from '@/lib/supabase/server'

export const metadata = { title: 'My account — Kaarivana' }

export default async function AccountPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const identity = user
    ? { name: user.user_metadata.display_name || user.email || 'Customer', email: user.email ?? '' }
    : null

  return (
    <Suspense fallback={null}>
      <AccountDashboard identity={identity} />
    </Suspense>
  )
}
