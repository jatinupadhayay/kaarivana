'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, Sparkles } from 'lucide-react'
import { getCustomerPrice, type Product } from '@/lib/data'
import { useKV } from '@/lib/store'
import { inr } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { Rating } from './primitives'

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const vendor = useKV((s) => s.vendors.find((v) => v.id === product.vendorId))
  const wished = useKV((s) => s.wishlist.includes(product.id))
  const toggle = useKV((s) => s.toggleWishlist)
  return (
    <article className={cn('group relative flex flex-col gap-3', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
        <Image
          src={product.image || '/placeholder.svg'}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          unoptimized={product.image.startsWith('data:')}
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.customizable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground backdrop-blur">
              <Sparkles className="size-3 text-primary" /> Customisable
            </span>
          )}
          {product.stock === 0 && <span className="rounded-full bg-foreground/80 px-2.5 py-1 text-[11px] font-medium text-background">Sold out</span>}
          {product.stock > 0 && product.stock <= 3 && <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground">Only {product.stock} left</span>}
        </div>
        <button
          onClick={() => toggle(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-card/90 backdrop-blur transition hover:scale-110 active:scale-90"
        >
          <Heart className={cn('size-4 transition-colors', wished ? 'fill-primary text-primary' : 'text-foreground')} />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">{vendor?.name}</p>
        <h3 className="text-sm font-medium leading-snug text-foreground text-pretty">
          <Link href={`/product/${product.id}`} className="after:absolute after:inset-0 hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 font-serif text-base font-semibold">{product.compareAtPrice && product.compareAtPrice > getCustomerPrice(product) && <span className="text-xs font-normal text-muted-foreground line-through">{inr(product.compareAtPrice)}</span>}{inr(getCustomerPrice(product))}</p>
          <Rating value={product.rating} count={product.reviews} />
        </div>
      </div>
    </article>
  )
}
