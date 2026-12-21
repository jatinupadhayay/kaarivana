import { cn } from '@/lib/utils'

type BtnVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success'
type BtnSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0'

const variants: Record<BtnVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/90',
  outline: 'border border-input bg-card text-foreground hover:border-primary hover:text-primary',
  ghost: 'text-foreground hover:bg-muted',
  danger: 'bg-destructive/10 text-destructive hover:bg-destructive/20',
  success: 'bg-success/15 text-success hover:bg-success/25',
}
const sizes: Record<BtnSize, string> = {
  sm: 'h-8 px-3.5 text-xs [&_svg]:size-3.5',
  md: 'h-10 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 px-7 text-base [&_svg]:size-5',
}

export function btn(variant: BtnVariant = 'primary', size: BtnSize = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}

export const inputCls =
  'w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive'

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

export const uid = (prefix: string) => `${prefix}-${Math.floor(10000 + Math.random() * 89999)}`
