import { SiteFooter } from '@/components/kv/site-footer'
import { SiteHeader } from '@/components/kv/site-header'

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  )
}
