import { Suspense } from 'react'
import { ShopView } from '@/components/shop/shop-view'

export const metadata = { title: 'Shop handmade — Kaarivana' }

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-20 text-muted-foreground">Loading products…</div>}>
      <ShopView />
    </Suspense>
  )
}
