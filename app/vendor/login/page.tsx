import { MarketplaceAuth } from '@/components/dash/marketplace-auth'

export const metadata = { title: 'Artist sign in — Kaarivana' }

export default function VendorLoginPage() {
  return <MarketplaceAuth role="vendor" />
}
