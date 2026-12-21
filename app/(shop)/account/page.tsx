import { Suspense } from 'react'
import { AccountDashboard } from '@/components/shop/account'

export const metadata = { title: 'My account — Kaarivana' }

export default function AccountPage() {
  return (
    <Suspense fallback={null}>
      <AccountDashboard />
    </Suspense>
  )
}
