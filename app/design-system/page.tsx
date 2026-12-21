import type { Metadata } from 'next'
import { DesignSystemShowcase } from '@/components/design-system/showcase'

export const metadata: Metadata = {
  title: 'Design System — Kaarivana',
  description:
    'Kaarivana’s visual foundations, accessible interface patterns, and reusable marketplace components.',
}

export default function DesignSystemPage() {
  return <DesignSystemShowcase />
}
