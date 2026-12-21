import Link from 'next/link'
import { cn } from '@/lib/utils'

/**
 * Temporary logo placeholder. Swap the dashed mark for the official Kaarivana logo file
 * (e.g. /public/brand/kaarivana-logo.svg) once it is provided.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-primary/60 font-mono text-[8px] font-semibold uppercase tracking-widest text-primary',
        className,
      )}
    >
      Logo
    </span>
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
