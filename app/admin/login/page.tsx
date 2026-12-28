import { MarketplaceAuth } from '@/components/dash/marketplace-auth'

export const metadata = { title: 'Admin sign in — Kaarivana' }

export default function AdminLoginPage() {
  return <MarketplaceAuth role="admin" />
}
