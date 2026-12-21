import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

const logoSrc = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202026-12-22%20at%2012.44.07%20AM-OCrDQHfxj3PRMJRiGpXvzXTczxyf8n.jpeg'

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src={logoSrc}
      alt=""
      width={1600}
      height={1600}
      unoptimized
      aria-hidden="true"
      className={cn('size-9 shrink-0 rounded-full object-cover', className)}
    />
  )
}

export function Logo({ href = '/', className, sub }: { href?: string; className?: string; sub?: string }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2.5', className)} aria-label="Kaarivana home">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-xl font-semibold tracking-tight text-foreground">Kaarivana</span>
        {sub && <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">{sub}</span>}
      </span>
    </Link>
  )
}
