import { VendorPortal } from '@/components/dash/vendor'

export const metadata = { title: 'Artist portal — Kaarivana' }

export default async function VendorPage({ params, searchParams }: { params: Promise<{ section?: string[] }>; searchParams: Promise<{ id?: string }> }) {
  const { section } = await params
  const { id } = await searchParams
  return <VendorPortal section={section?.[0]} query={id} />
}
