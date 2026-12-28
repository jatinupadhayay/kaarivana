import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { DM_Sans, Fraunces } from 'next/font/google'
import { Toaster } from '@/components/kv/toaster'
import { PrototypeSwitcher } from '@/components/kv/prototype-switcher'
import './globals.css'

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' })
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' })

export const metadata: Metadata = {
  title: 'Kaarivana — Handmade by India’s Artisans',
  description:
    'Discover handmade Indian crafts and custom commissions from independent artisans. Artist listings, purchase-price negotiation, and product approvals run through the Kaarivana marketplace.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#faf6ef',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable} bg-background`}>
      <body className="antialiased">
        {children}
        <Toaster />
        <PrototypeSwitcher />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
