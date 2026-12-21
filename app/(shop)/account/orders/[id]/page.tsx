import { OrderDetail } from '@/components/shop/account'

export default async function AccountOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <OrderDetail id={id} />
}
