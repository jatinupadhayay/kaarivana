import { redirect } from 'next/navigation'

export const metadata = { title: 'Artist portal — Kaarivana' }

export default function VendorPage() {
  redirect('/vendor/products')
}
