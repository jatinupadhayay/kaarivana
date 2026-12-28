import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AdminProducts } from '@/components/dash/admin-products'

export const metadata = { title: 'Product approvals — Kaarivana' }

export default async function AdminProductsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'admin') redirect('/admin/login?error=access')
  const [{ data: products }, { data: procurement }] = await Promise.all([
    supabase.from('products').select('id,vendor_id,name,description,category_id,image_url,stock,status,customer_selling_price,displayed_mrp,discount_percent,created_at').order('created_at', { ascending: false }),
    supabase.from('product_procurement').select('product_id,vendor_requested_price,negotiated_purchase_price,admin_purchase_offer,vendor_counter_price,purchase_price_status,offer_note'),
  ])
  return <AdminProducts email={user.email ?? ''} products={products ?? []} procurement={procurement ?? []} />
}
