import { AdminPanel } from '@/components/dash/admin'

export const metadata = { title: 'Admin — Kaarivana' }

export default async function AdminPage({ params }: { params: Promise<{ section?: string[] }> }) {
  const { section } = await params
  return <AdminPanel section={section?.[0]} />
}
