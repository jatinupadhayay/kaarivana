import { CustomRequestDetail } from '@/components/shop/custom'

export default async function RequestPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params
  const sp = await searchParams
  return <CustomRequestDetail id={id} isNew={sp.new === '1'} />
}
