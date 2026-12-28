import { MarketplaceAuth } from '@/components/dash/marketplace-auth'

export const metadata = { title: 'Create artist account — Kaarivana' }

export default function VendorSignupPage() {
  return <MarketplaceAuth role="vendor" mode="signup" />
}
