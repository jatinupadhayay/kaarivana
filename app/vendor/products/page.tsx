import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { VendorProducts } from '@/components/dash/vendor-products'

export const metadata = { title: 'Your product listings — Kaarivana' }

export default async function VendorProductsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/vendor/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'vendor') redirect('/vendor/login?error=access')
  const [{ data: products }, { data: procurement }] = await Promise.all([
    supabase.from('products').select('id,name,description,category_id,image_url,stock,status,created_at').eq('vendor_id', user.id).order('created_at', { ascending: false }),
    supabase.from('product_procurement').select('product_id,vendor_requested_price,negotiated_purchase_price,admin_purchase_offer,vendor_counter_price,purchase_price_status,offer_note'),
  ])
  return <VendorProducts email={user.email ?? ''} products={products ?? []} procurement={procurement ?? []} />
}
