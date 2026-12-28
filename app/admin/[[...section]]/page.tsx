import { redirect } from 'next/navigation'

export const metadata = { title: 'Marketplace administration — Kaarivana' }

export default function AdminPage() {
  redirect('/admin/products')
}
