'use client'

import { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { SlidersHorizontal, X } from 'lucide-react'
import { categories, getCustomerPrice } from '@/lib/data'
import { getProductSearchScore } from '@/lib/product-search'
import { useKV } from '@/lib/store'
import { btn, inputCls } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { ProductCard } from '@/components/kv/product-card'
import { Drawer, EmptyState } from '@/components/kv/primitives'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'rating'

export function ShopView() {
  const router = useRouter()
  const params = useSearchParams()
  const q = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const allProducts = useKV((s) => s.products)
  const vendors = useKV((s) => s.vendors)
  const [maxPrice, setMaxPrice] = useState(10000)
  const [vendor, setVendor] = useState('')
  const [onlyCustom, setOnlyCustom] = useState(false)
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState<Sort>('featured')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    router.replace(`/shop?${next.toString()}`, { scroll: false })
  }

  const products = useMemo(() => {
    const list = allProducts.filter(
      (p) =>
        p.status === 'approved' &&
        (!category || p.categoryId === category) &&
        (!vendor || p.vendorId === vendor) &&
        getCustomerPrice(p) <= maxPrice &&
        (!onlyCustom || p.customizable) &&
        (!inStock || p.stock > 0) &&
        (!q || getProductSearchScore(p, q) !== null),
    )
    if (q && sort === 'featured') list.sort((a, b) => (getProductSearchScore(a, q) ?? Infinity) - (getProductSearchScore(b, q) ?? Infinity))
    if (sort === 'price-asc') list.sort((a, b) => getCustomerPrice(a) - getCustomerPrice(b))
    if (sort === 'price-desc') list.sort((a, b) => getCustomerPrice(b) - getCustomerPrice(a))
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating)
    return list
  }, [allProducts, q, category, vendor, maxPrice, onlyCustom, inStock, sort])

  const activeCat = categories.find((c) => c.id === category)

  const filters = (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Category</legend>
        <button onClick={() => setParam('category', '')} className={cn('rounded-lg px-3 py-2 text-left text-sm transition', !category ? 'bg-primary/10 font-medium text-primary' : 'hover:bg-muted')}>
          All crafts
        </button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => setParam('category', c.id)} className={cn('rounded-lg px-3 py-2 text-left text-sm transition', category === c.id ? 'bg-primary/10 font-medium text-primary' : 'hover:bg-muted')}>
            {c.name}
          </button>
        ))}
      </fieldset>
      <div className="flex flex-col gap-3">
        <label htmlFor="price" className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Max price: ₹{maxPrice.toLocaleString('en-IN')}
        </label>
        <input id="price" type="range" min={500} max={10000} step={250} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="accent-primary" />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="vendor" className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Artist</label>
        <select id="vendor" value={vendor} onChange={(e) => setVendor(e.target.value)} className={inputCls}>
          <option value="">All artists</option>
          {vendors.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={onlyCustom} onChange={(e) => setOnlyCustom(e.target.checked)} className="size-4 accent-primary" /> Customisable only
        </label>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="size-4 accent-primary" /> In stock only
        </label>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <div className="flex flex-col gap-2 border-b border-border pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Ready-made</p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight md:text-5xl">{activeCat ? activeCat.name : q ? `Results for “${q}”` : 'All handmade products'}</h1>
        <p className="text-muted-foreground">{products.length} pieces from verified artisans</p>
      </div>
      <div className="mt-8 flex gap-10">
        <aside className="hidden w-60 shrink-0 lg:block" aria-label="Filters">{filters}</aside>
        <div className="flex-1">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <button onClick={() => setFiltersOpen(true)} className={btn('outline', 'sm', 'lg:hidden')}>
              <SlidersHorizontal /> Filters
            </button>
            {q && (
              <button onClick={() => setParam('q', '')} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs">
                “{q}” <X className="size-3" />
              </button>
            )}
            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="sort" className="text-sm text-muted-foreground">Sort</label>
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-9 rounded-full border border-input bg-card px-3 text-sm outline-none focus:border-primary">
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </div>
          </div>
          {products.length === 0 ? (
            <EmptyState title="Nothing matches yet" body="Try widening your filters — or describe what you want and an artist can make it for you." action={<a href="/custom" className={btn('primary')}>Request a custom piece</a>} />
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
              {products.map((p, i) => (
                <div key={p.id} className="kv-fade-up" style={{ animationDelay: `${i * 0.04}s` }}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters" side="left">
        <div className="p-5">{filters}</div>
      </Drawer>
    </div>
  )
}
