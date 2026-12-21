import type { Product } from '@/lib/data'

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

function editDistanceWithin(a: string, b: string, limit: number): number | null {
  if (Math.abs(a.length - b.length) > limit) return null

  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let row = 1; row <= a.length; row += 1) {
    const current = [row]
    let smallest = row
    for (let column = 1; column <= b.length; column += 1) {
      const cost = a[row - 1] === b[column - 1] ? 0 : 1
      const distance = Math.min(
        previous[column] + 1,
        current[column - 1] + 1,
        previous[column - 1] + cost,
      )
      current[column] = distance
      smallest = Math.min(smallest, distance)
    }
    if (smallest > limit) return null
    previous = current
  }

  return previous[b.length] <= limit ? previous[b.length] : null
}

export function getProductSearchScore(product: Product, query: string): number | null {
  const normalizedQuery = normalize(query)
  if (!normalizedQuery) return 0

  const name = normalize(product.name)
  const fields = [name, ...product.tags, product.material, product.description].map(normalize)
  const terms = normalizedQuery.split(/\s+/).filter(Boolean)
  const nameWords = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  let score = name.startsWith(normalizedQuery) ? 0 : name.includes(normalizedQuery) ? 1 : 0

  for (const term of terms) {
    const words = fields.flatMap((field) => field.split(/[^\p{L}\p{N}]+/u).filter(Boolean))
    const inName = nameWords.some((word) => word.includes(term))
    const startsNameWord = nameWords.some((word) => word.startsWith(term))
    const exactMatch = fields.some((field) => field.includes(term))

    if (name.startsWith(normalizedQuery)) continue
    if (inName) {
      score += startsNameWord ? 0 : 1
      continue
    }
    if (exactMatch) {
      score += 2
      continue
    }

    if (term.length < 3) return null
    const maxDistance = term.length <= 3 ? 1 : 2
    const distance = words.reduce<number | null>((best, word) => {
      const candidate = editDistanceWithin(term, word, maxDistance)
      return candidate !== null && (best === null || candidate < best) ? candidate : best
    }, null)

    if (distance === null) return null
    score += 4 + distance
  }

  return score
}

export function getProductSearchSuggestions(products: Product[], query: string, limit = 5) {
  return products
    .filter((product) => product.status === 'approved')
    .map((product) => ({ product, score: getProductSearchScore(product, query) }))
    .filter((result): result is { product: Product; score: number } => result.score !== null)
    .sort((a, b) => a.score - b.score || a.product.name.localeCompare(b.product.name))
    .slice(0, limit)
    .map(({ product }) => product)
}
