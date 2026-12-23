'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { getCategory, getCustomerPrice, type Product } from '@/lib/data'
import { getProductSearchSuggestions } from '@/lib/product-search'
import { inr } from '@/lib/ui'

type ProductSearchProps = {
  id: string
  value: string
  products: Product[]
  placeholder: string
  inputClassName: string
  onChange: (value: string) => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  onSelect?: () => void
  showIcon?: boolean
}

export function ProductSearch({
  id,
  value,
  products,
  placeholder,
  inputClassName,
  onChange,
  onSubmit,
  onSelect,
  showIcon = false,
}: ProductSearchProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listId = `${id}-suggestions`
  const suggestions = useMemo(
    () => getProductSearchSuggestions(products, value).filter((product) => product.name.trim()),
    [products, value],
  )
  const isVisible = isOpen && Boolean(value.trim()) && suggestions.length > 0

  const chooseProduct = (product: Product) => {
    setIsOpen(false)
    onSelect?.()
    router.push(`/product/${product.id}`)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return

    if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1))
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
    } else if (event.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      event.preventDefault()
      chooseProduct(suggestions[activeIndex])
    }
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        onSubmit(event)
        setIsOpen(false)
        setActiveIndex(-1)
      }}
      className="w-full"
    >
      <div
        className="relative w-full"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOpen(false)
        }}
      >
        {showIcon && <Search aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />}
        <input
          id={id}
          type="search"
          role="combobox"
          autoComplete="off"
          aria-label="Search handmade products"
          aria-autocomplete="list"
          aria-expanded={isVisible}
          aria-controls={listId}
          aria-activedescendant={activeIndex >= 0 && isVisible ? `${listId}-option-${activeIndex}` : undefined}
          value={value}
          onChange={(event) => {
            onChange(event.target.value)
            setIsOpen(true)
            setActiveIndex(-1)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={inputClassName}
        />
        {isVisible && (
          <ul id={listId} role="listbox" aria-label="Product suggestions" className="absolute left-0 right-0 top-full z-[90] mt-2 max-h-[min(60vh,24rem)] overflow-y-auto rounded-2xl border border-border bg-card p-2 shadow-xl">
            {suggestions.map((product, index) => (
              <li key={product.id} role="presentation">
                <Link
                  id={`${listId}-option-${index}`}
                  href={`/product/${product.id}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  onClick={() => {
                    setIsOpen(false)
                    onSelect?.()
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`flex items-center gap-3 rounded-xl p-2 transition-colors ${activeIndex === index ? 'bg-muted' : 'hover:bg-muted'}`}
                >
                  <Image
                    src={product.image}
                    alt=""
                    width={44}
                    height={44}
                    className="size-11 shrink-0 rounded-lg object-cover"
                    unoptimized={product.image.startsWith('data:')}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                    <span className="line-clamp-2 text-sm font-medium text-foreground">{product.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{getCategory(product.categoryId)?.name ?? product.material}</span>
                  </span>
                  <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">{inr(getCustomerPrice(product))}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  )
}
