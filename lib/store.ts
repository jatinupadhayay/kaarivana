'use client'

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { CUSTOM_STAGES, seedProducts, vendors as seedVendors, type Product, type Vendor } from '@/lib/data'
import { uid } from '@/lib/ui'
import { evaluateCoupon, seedCoupons, type Coupon } from '@/lib/coupons'

export type Audience = 'customer' | 'vendor' | 'admin'
export type CartItem = { productId: string; qty: number; customization?: string }
export type OrderItem = { productId?: string; name: string; image: string; price: number; qty: number; customization?: string }
export type Order = {
  id: string
  kind: 'ready' | 'custom'
  items: OrderItem[]
  total: number
  payment: 'cod' | 'prepaid'
  stage: number
  createdAt: string
  address: string
  mobile: string
  reviewed: boolean
  trackingId: string
  vendorId: string
  customRequestId?: string
  cancelled?: boolean
  couponCode?: string
  couponDiscount?: number
}
export type ChangeRequest = { id: string; text: string; status: 'pending' | 'accepted' | 'rejected' }
export type ArtistResponse = { vendorId: string; decision: 'accepted' | 'rejected'; reason?: string }
export type CustomRequest = {
  id: string
  categoryId: string
  categoryDetails?: string
  title: string
  description: string
  refs: string[]
  offeredPrice: number
  deadline: string
  status: 'open' | 'locked' | 'cancelled'
  cancelReason?: 'pricing' | 'no-acceptance'
  stage: number
  artistId?: string
  responses: ArtistResponse[]
  changes: ChangeRequest[]
  paid: boolean
  orderId?: string
  createdAt: string
}
export type Notice = { id: string; to: Audience; title: string; body: string; time: string; read: boolean; href?: string }
export type Toast = { id: string; title: string; body?: string; tone: 'success' | 'info' | 'error' }
export type VendorApplication = {
  id: string
  name: string
  owner: string
  craft: string
  location: string
  email: string
  phone: string
  categories: string[]
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
  adminTerms?: string
}
export type PriceRevision = { id: string; productId: string; oldPrice: number; newPrice: number; status: 'pending' | 'admin-countered' | 'artist-countered' | 'approved' | 'rejected'; note: string; adminCounterPrice?: number; artistCounterPrice?: number; adminTerms?: string }
export type Cancellation = {
  id: string
  orderId: string
  reason: string
  scenario: 'pre-production' | 'in-progress' | 'completed' | 'ready-return'
  orderTotal: number
  fee: number
  artistExpense: number
  refund: number
  status: 'pending' | 'approved' | 'rejected'
  refundStatus: 'not-applicable' | 'awaiting' | 'initiated'
  payment: 'cod' | 'prepaid'
}
export type Payout = { id: string; vendorId: string; amount: number; period: string; orders: number; status: 'scheduled' | 'paid' | 'on-hold' }
export type Review = { id: string; productId: string; orderId: string; rating: number; text: string; author: string; status: 'published' | 'hidden'; date: string }

const now = () => new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const today = () => new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })
const todayKey = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export const CANCELLATION_FEE_RATE = 0.05

export function computeCancellation(order: Order, req?: CustomRequest, artistExpense = 0) {
  if (order.kind === 'ready') {
    return { scenario: 'ready-return' as const, fee: 0, artistExpense: 0, refund: order.total }
  }
  const stage = req?.stage ?? order.stage
  if (stage < 3) return { scenario: 'pre-production' as const, fee: 0, artistExpense: 0, refund: order.total }
  if (stage === 3) {
    const fee = Math.round(order.total * CANCELLATION_FEE_RATE)
    return {
      scenario: 'in-progress' as const,
      fee,
      artistExpense,
      refund: Math.max(0, order.total - fee - artistExpense),
    }
  }
  return { scenario: 'completed' as const, fee: order.total, artistExpense: 0, refund: 0 }
}

type State = {
  products: Product[]
  vendors: Vendor[]
  cart: CartItem[]
  wishlist: string[]
  orders: Order[]
  requests: CustomRequest[]
  notices: Notice[]
  toasts: Toast[]
  applications: VendorApplication[]
  priceRevisions: PriceRevision[]
  cancellations: Cancellation[]
  payouts: Payout[]
  reviews: Review[]
  coupons: Coupon[]
  featured: string[]
  customer: { name: string; email: string; phone: string; loggedIn: boolean }
  currentVendorId: string | null
  introSeen: boolean
  addresses: { id: string; label: string; line: string }[]
}

type Actions = {
  toast: (t: Omit<Toast, 'id'>) => void
  dismissToast: (id: string) => void
  notify: (n: Omit<Notice, 'id' | 'time' | 'read'>) => void
  markRead: (to: Audience) => void
  setIntroSeen: () => void
  login: (name?: string) => void
  logout: () => void
  addToCart: (productId: string, qty?: number, customization?: string) => void
  setQty: (productId: string, qty: number) => void
  removeFromCart: (productId: string) => void
  toggleWishlist: (productId: string) => void
  placeOrder: (payment: 'cod' | 'prepaid', address: string, mobile: string, itemsOverride?: CartItem[], couponCode?: string) => string | null
  advanceOrder: (orderId: string) => void
  submitReview: (orderId: string, rating: number, text: string) => void
  createRequest: (r: Pick<CustomRequest, 'categoryId' | 'title' | 'description' | 'refs' | 'offeredPrice' | 'deadline'> & { categoryDetails?: string }) => string
  artistAccept: (reqId: string, vendorId: string) => boolean
  artistReject: (reqId: string, vendorId: string, reason: string) => void
  simulateNoAcceptance: (reqId: string) => void
  payCustom: (reqId: string, couponCode?: string) => boolean
  advanceCustom: (reqId: string) => void
  addChange: (reqId: string, text: string) => void
  decideChange: (reqId: string, changeId: string, decision: 'accepted' | 'rejected') => void
  submitApplication: (a: Omit<VendorApplication, 'id' | 'status' | 'submittedAt'>) => string
  decideApplication: (id: string, decision: 'approved' | 'rejected', terms?: string) => void
  vendorLogin: (vendorId: string) => void
  vendorLogout: () => void
  saveProduct: (p: Omit<Product, 'id' | 'rating' | 'reviews' | 'status'> & { id?: string }) => void
  updateStock: (productId: string, stock: number) => void
  decideProduct: (productId: string, decision: 'approved' | 'rejected', customerPrice?: number, compareAtPrice?: number) => boolean
  requestPriceRevision: (productId: string, newPrice: number, note: string) => void
  decidePriceRevision: (id: string, decision: 'approved' | 'rejected') => void
  counterPriceRevision: (id: string, price: number, terms: string) => void
  respondPriceRevision: (id: string, decision: 'accepted' | 'countered' | 'rejected', counterPrice?: number) => void
  requestCancellation: (orderId: string, reason: string) => void
  decideCancellation: (id: string, decision: 'approved' | 'rejected') => void
  initiateRefund: (id: string) => void
  setPayout: (id: string, status: Payout['status']) => void
  setReviewStatus: (id: string, status: Review['status']) => void
  toggleFeatured: (vendorId: string) => void
  saveCoupon: (coupon: Omit<Coupon, 'id' | 'redemptions' | 'createdFrom'> & { id?: string }) => boolean
  toggleCoupon: (couponId: string, active: boolean) => void
}

const seedOrders: Order[] = [
  {
    id: 'KV-24817',
    kind: 'ready',
    items: [{ productId: 'p2', name: 'Molela Terracotta Vase Set', image: '/images/pottery.png', price: 2180, qty: 1 }],
    total: 2180,
    payment: 'prepaid',
    stage: 5,
    createdAt: '02 Dec 2026',
    address: '14, 3rd Cross, Indiranagar, Bengaluru 560038',
    mobile: '9876543210',
    reviewed: false,
    trackingId: 'SR-PLACEHOLDER-77410',
    vendorId: 'v2',
  },
  {
    id: 'KV-25102',
    kind: 'ready',
    items: [{ productId: 'p5', name: 'Oxidised Silver Jhumka Set', image: '/images/jewellery.png', price: 1650, qty: 2 }],
    total: 3300,
    payment: 'cod',
    stage: 3,
    createdAt: '16 Dec 2026',
    address: '14, 3rd Cross, Indiranagar, Bengaluru 560038',
    mobile: '9876543210',
    reviewed: false,
    trackingId: 'SR-PLACEHOLDER-81922',
    vendorId: 'v4',
  },
  {
    id: 'KV-C3391',
    kind: 'custom',
    items: [{ name: 'Custom Madhubani wedding panel', image: '/images/painting.png', price: 7800, qty: 1 }],
    total: 7800,
    payment: 'prepaid',
    stage: 3,
    createdAt: '09 Dec 2026',
    address: 'B-402, Sea Breeze Apts, Andheri West, Mumbai 400053',
    mobile: '9876543210',
    reviewed: false,
    trackingId: 'Awaiting pickup',
    vendorId: 'v3',
    customRequestId: 'CR-3391',
  },
]

const seedRequests: CustomRequest[] = [
  {
    id: 'CR-3391',
    categoryId: 'painting',
    title: 'Madhubani wedding panel with couple’s names',
    description: 'A2 Madhubani panel with a bride & groom motif, lotus border, names “Aarav & Diya” in Devanagari at the bottom. Warm reds and greens.',
    refs: ['/images/painting.png'],
    offeredPrice: 7800,
    deadline: '2027-01-10',
    status: 'locked',
    stage: 3,
    artistId: 'v3',
    responses: [{ vendorId: 'v3', decision: 'accepted' }],
    changes: [{ id: 'ch-1', text: 'Make the lotus border slightly wider.', status: 'accepted' }],
    paid: true,
    orderId: 'KV-C3391',
    createdAt: '08 Dec 2026',
  },
  {
    id: 'CR-4120',
    categoryId: 'painting',
    title: 'Gond-style tree of life for nursery',
    description: '24x36 inch Gond painting of a tree of life with birds and deer, soft palette suitable for a baby’s room.',
    refs: ['/images/custom.png'],
    offeredPrice: 5200,
    deadline: '2027-01-20',
    status: 'open',
    stage: 1,
    responses: [],
    changes: [],
    paid: false,
    createdAt: '19 Dec 2026',
  },
]

const useKVStore = create<State & Actions>((set, get) => ({
  products: seedProducts,
  vendors: seedVendors,
  cart: [],
  wishlist: [],
  orders: seedOrders,
  requests: seedRequests,
  notices: [
    { id: 'n1', to: 'customer', title: 'Your order KV-24817 was delivered', body: 'Share a review to help other buyers.', time: '05 Dec 2026, 4:12 pm', read: false, href: '/account/orders/KV-24817' },
    { id: 'n2', to: 'vendor', title: 'New custom request matches your craft', body: 'Gond-style tree of life — offered ₹5,200.', time: '19 Dec 2026, 10:03 am', read: false, href: '/vendor/requests' },
    { id: 'n3', to: 'admin', title: 'Cancellation awaiting review', body: 'KV-C2210 — in-progress custom order.', time: '20 Dec 2026, 9:40 am', read: false, href: '/admin/cancellations' },
  ],
  toasts: [],
  applications: [
    { id: 'APP-118', name: 'Longpi Black Pottery House', owner: 'Ngazek Shimray', craft: 'Black stone pottery', location: 'Ukhrul, Manipur', email: 'longpi@example.in', phone: '9436000000', categories: ['pottery'], status: 'pending', submittedAt: '18 Dec 2026' },
    { id: 'APP-117', name: 'Pochampally Ikat Looms', owner: 'Srinivas Rao', craft: 'Ikat weaving', location: 'Pochampally, Telangana', email: 'ikat@example.in', phone: '9848000000', categories: ['textiles'], status: 'pending', submittedAt: '17 Dec 2026' },
  ],
  priceRevisions: [{ id: 'PR-31', productId: 'p3', oldPrice: 3890, newPrice: 4250, status: 'pending', note: 'Brass scrap cost up 9% this quarter.' }],
  cancellations: [
    { id: 'CN-2210', orderId: 'KV-C2210', reason: 'Event postponed, no longer needed', scenario: 'in-progress', orderTotal: 12000, fee: 600, artistExpense: 1450, refund: 9950, status: 'pending', refundStatus: 'awaiting', payment: 'prepaid' },
  ],
  payouts: [
    { id: 'PO-901', vendorId: 'v1', amount: 48210, period: '1–15 Dec 2026', orders: 9, status: 'scheduled' },
    { id: 'PO-902', vendorId: 'v2', amount: 21340, period: '1–15 Dec 2026', orders: 11, status: 'scheduled' },
    { id: 'PO-903', vendorId: 'v3', amount: 33900, period: '1–15 Dec 2026', orders: 6, status: 'on-hold' },
    { id: 'PO-887', vendorId: 'v4', amount: 18750, period: '16–30 Nov 2026', orders: 7, status: 'paid' },
  ],
  reviews: [
    { id: 'RV-1', productId: 'p1', orderId: 'KV-21004', rating: 5, text: 'The indigo is so deep and the print is crisp. Worth every rupee.', author: 'Priya S., Pune', status: 'published', date: '28 Nov 2026' },
    { id: 'RV-2', productId: 'p4', orderId: 'KV-21877', rating: 5, text: 'Arrived beautifully packed. The colours are even richer in person.', author: 'Rahul M., Delhi', status: 'published', date: '01 Dec 2026' },
    { id: 'RV-3', productId: 'p5', orderId: 'KV-22011', rating: 3, text: 'Pretty, but one hook was slightly bent.', author: 'Neha K., Jaipur', status: 'published', date: '04 Dec 2026' },
  ],
  coupons: seedCoupons,
  featured: ['v1', 'v3'],
  customer: { name: 'Diya Sharma', email: 'diya@example.in', phone: '9876543210', loggedIn: false },
  currentVendorId: null,
  introSeen: false,
  addresses: [
    { id: 'a1', label: 'Home', line: '14, 3rd Cross, Indiranagar, Bengaluru, Karnataka 560038' },
    { id: 'a2', label: 'Office', line: 'B-402, Sea Breeze Apts, Andheri West, Mumbai, Maharashtra 400053' },
  ],

  toast: (t) => {
    const id = uid('t')
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }))
    setTimeout(() => get().dismissToast(id), 4200)
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  notify: (n) => set((s) => ({ notices: [{ ...n, id: uid('n'), time: now(), read: false }, ...s.notices] })),
  markRead: (to) => set((s) => ({ notices: s.notices.map((n) => (n.to === to ? { ...n, read: true } : n)) })),
  setIntroSeen: () => set({ introSeen: true }),
  login: (name) => set((s) => ({ customer: { ...s.customer, name: name || s.customer.name, loggedIn: true } })),
  logout: () => set((s) => ({ customer: { ...s.customer, loggedIn: false } })),

  addToCart: (productId, qty = 1, customization) =>
    set((s) => {
      const existing = s.cart.find((c) => c.productId === productId)
      if (existing) return { cart: s.cart.map((c) => (c.productId === productId ? { ...c, qty: c.qty + qty, customization: customization ?? c.customization } : c)) }
      return { cart: [...s.cart, { productId, qty, customization }] }
    }),
  setQty: (productId, qty) =>
    set((s) => ({ cart: qty <= 0 ? s.cart.filter((c) => c.productId !== productId) : s.cart.map((c) => (c.productId === productId ? { ...c, qty } : c)) })),
  removeFromCart: (productId) => set((s) => ({ cart: s.cart.filter((c) => c.productId !== productId) })),
  toggleWishlist: (productId) => {
    const has = get().wishlist.includes(productId)
    set((s) => ({ wishlist: has ? s.wishlist.filter((w) => w !== productId) : [...s.wishlist, productId] }))
    get().toast({ title: has ? 'Removed from wishlist' : 'Saved to wishlist', tone: 'info' })
  },

  placeOrder: (payment, address, mobile, itemsOverride, couponCode) => {
    const s = get()
    const lines = itemsOverride ?? s.cart
    const items: OrderItem[] = lines.map((c) => {
      const pr = s.products.find((x) => x.id === c.productId)!
      return { productId: pr.id, name: pr.name, image: pr.image, price: pr.customerPrice ?? pr.price, qty: c.qty, customization: c.customization }
    })
    const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0)
    const evaluation = couponCode ? evaluateCoupon(s.coupons, couponCode, { subtotal, mobile, orderType: 'ready', products: lines.map((line) => s.products.find((product) => product.id === line.productId)!).filter(Boolean) }) : undefined
    if (evaluation && !evaluation.valid) return null
    const discount = evaluation?.valid ? evaluation.discountAmount : 0
    const total = Math.max(0, subtotal - discount)
    const id = uid('KV')
    const firstVendor = s.products.find((x) => x.id === lines[0]?.productId)?.vendorId ?? 'v1'
    const order: Order = { id, kind: 'ready', items, total, ...(evaluation?.valid ? { couponCode: evaluation.coupon.code, couponDiscount: discount } : {}), payment, stage: 0, createdAt: today(), address, mobile, reviewed: false, trackingId: `SR-PLACEHOLDER-${id.slice(3)}`, vendorId: firstVendor }
    set((st) => ({
      orders: [order, ...st.orders],
      cart: itemsOverride ? st.cart : [],
      coupons: evaluation?.valid ? st.coupons.map((coupon) => coupon.id === evaluation.coupon.id ? { ...coupon, redemptions: [...coupon.redemptions, { mobile, customerName: s.customer.name, orderId: id, discountAmount: discount, redeemedAt: todayKey() }] } : coupon) : st.coupons,
      products: st.products.map((pr) => {
        const l = lines.find((c) => c.productId === pr.id)
        return l ? { ...pr, stock: Math.max(0, pr.stock - l.qty) } : pr
      }),
    }))
    get().notify({ to: 'customer', title: `Order ${id} placed`, body: payment === 'cod' ? 'Pay cash on delivery.' : 'Payment received (simulated).', href: `/order/${id}` })
    get().notify({ to: 'vendor', title: `New order ${id}`, body: `${items.length} item(s) to accept and pack.`, href: '/vendor/orders' })
    return id
  },

  advanceOrder: (orderId) => {
    const o = get().orders.find((x) => x.id === orderId)
    if (!o || o.cancelled) return
    const max = o.kind === 'ready' ? 5 : 6
    if (o.stage >= max) return
    const next = o.stage + 1
    set((s) => ({
      orders: s.orders.map((x) => (x.id === orderId ? { ...x, stage: next } : x)),
      requests: o.customRequestId ? s.requests.map((r) => (r.id === o.customRequestId ? { ...r, stage: Math.min(6, next) } : r)) : s.requests,
    }))
    const stages = o.kind === 'ready' ? ['Order placed', 'Accepted', 'Processing', 'Pickup scheduled', 'Out for delivery', 'Delivered'] : CUSTOM_STAGES
    get().notify({ to: 'customer', title: `${o.kind === 'ready' ? 'Order' : 'Custom order'} ${o.id} updated`, body: stages[next], href: `/account/orders/${o.id}` })
  },
  submitReview: (orderId, rating, text) => {
    const o = get().orders.find((x) => x.id === orderId)
    if (!o) return
    const delivered = o.kind === 'ready' ? o.stage >= 5 : o.stage >= 6
    if (!delivered) {
      get().toast({ title: 'Reviews open after delivery', tone: 'error' })
      return
    }
    set((s) => ({
      orders: s.orders.map((x) => (x.id === orderId ? { ...x, reviewed: true } : x)),
      reviews: [{ id: uid('RV'), productId: o.items[0].productId ?? 'custom', orderId, rating, text, author: `${s.customer.name.split(' ')[0]} (verified buyer)`, status: 'published', date: today() }, ...s.reviews],
    }))
    get().toast({ title: 'Thank you for your review', body: 'It is now visible on the product page.', tone: 'success' })
  },

  createRequest: (r) => {
    const id = uid('CR')
    set((s) => ({ requests: [{ ...r, id, status: 'open', stage: 1, responses: [], changes: [], paid: false, createdAt: today() }, ...s.requests] }))
    const matching = get().vendors.filter((v) => v.categories.includes(r.categoryId))
    get().notify({ to: 'customer', title: 'Custom request sent', body: r.categoryId === 'other' ? 'The Kaarivana team will review your request and match it with an artist.' : `Shared with ${matching.length} matching artist(s).`, href: `/custom/${id}` })
    if (r.categoryId === 'other') get().notify({ to: 'admin', title: 'Custom request needs manual matching', body: `${r.title} · ${r.categoryDetails ?? 'Other craft'}`, href: '/admin/custom' })
    else get().notify({ to: 'vendor', title: 'New custom request matches your craft', body: `${r.title} — offered ₹${r.offeredPrice.toLocaleString('en-IN')}`, href: '/vendor/requests' })
    return id
  },
  artistAccept: (reqId, vendorId) => {
    const s = get()
    const r = s.requests.find((x) => x.id === reqId)
    const vendor = s.vendors.find((x) => x.id === vendorId)
    if (!r || r.status !== 'open' || !vendor?.categories.includes(r.categoryId) || r.responses.some((x) => x.vendorId === vendorId)) {
      get().toast({ title: 'Request can’t be accepted', body: 'It may be closed, already answered, or outside your craft categories.', tone: 'error' })
      return false
    }
    set((state) => ({
      requests: state.requests.map((x) =>
        x.id === reqId ? { ...x, status: 'locked', stage: 2, artistId: vendorId, responses: [...x.responses, { vendorId, decision: 'accepted' }] } : x,
      ),
    }))
    get().notify({ to: 'customer', title: 'An artist accepted your request', body: `${vendor.name} accepted at your offered price. Complete prepaid payment to start production.`, href: `/custom/${reqId}` })
    return true
  },
  artistReject: (reqId, vendorId, reason) => {
    const s = get()
    const r = s.requests.find((x) => x.id === reqId)
    const vendor = s.vendors.find((x) => x.id === vendorId)
    if (!r || r.status !== 'open' || !vendor?.categories.includes(r.categoryId) || r.responses.some((x) => x.vendorId === vendorId)) return
    const responses = [...r.responses, { vendorId, decision: 'rejected' as const, reason }]
    const matching = s.vendors.filter((v) => v.categories.includes(r.categoryId))
    const allRejected = matching.every((m) => responses.some((response) => response.vendorId === m.id && response.decision === 'rejected'))
    const pricing = responses.some((response) => response.reason === 'Price too low')
    set((state) => ({
      requests: state.requests.map((x) => x.id === reqId ? {
        ...x,
        responses,
        ...(allRejected ? { status: 'cancelled' as const, cancelReason: pricing ? 'pricing' as const : 'no-acceptance' as const } : {}),
      } : x),
    }))
    get().notify({ to: 'vendor', title: 'Custom request declined', body: `${r.title} — your response was recorded.`, href: '/vendor/requests' })
    if (allRejected) {
      get().notify({
        to: 'customer',
        title: 'Custom request cancelled',
        body: pricing ? 'Artists felt the offered price was too low. Consider increasing it and submitting a new request.' : 'No artist could take this request.',
        href: `/custom/${reqId}`,
      })
    }
  },
  simulateNoAcceptance: (reqId) => {
    const request = get().requests.find((x) => x.id === reqId)
    if (!request || request.status !== 'open') return
    set((s) => ({ requests: s.requests.map((x) => (x.id === reqId ? { ...x, status: 'cancelled', cancelReason: 'no-acceptance' } : x)) }))
    get().notify({ to: 'customer', title: 'Custom request cancelled', body: 'No artist accepted within the response window.', href: `/custom/${reqId}` })
  },
  payCustom: (reqId, couponCode) => {
    const s = get()
    const r = s.requests.find((x) => x.id === reqId)
    if (!r || r.status !== 'locked' || r.paid) return false
    const evaluation = couponCode ? evaluateCoupon(s.coupons, couponCode, { subtotal: r.offeredPrice, mobile: s.customer.phone, orderType: 'custom', products: [{ categoryId: r.categoryId }] }) : undefined
    if (evaluation && !evaluation.valid) return false
    const discount = evaluation?.valid ? evaluation.discountAmount : 0
    const orderId = `KV-C${reqId.slice(3)}`
    const order: Order = {
      id: orderId,
      kind: 'custom',
      items: [{ name: r.title, image: r.refs[0] ?? '/images/custom.png', price: r.offeredPrice, qty: 1 }],
      total: Math.max(0, r.offeredPrice - discount),
      ...(evaluation?.valid ? { couponCode: evaluation.coupon.code, couponDiscount: discount } : {}),
      payment: 'prepaid',
      stage: 3,
      createdAt: today(),
      address: s.addresses[0].line,
      mobile: s.customer.phone,
      reviewed: false,
      trackingId: 'Awaiting pickup',
      vendorId: r.artistId!,
      customRequestId: reqId,
    }
    set((st) => ({
      requests: st.requests.map((x) => (x.id === reqId ? { ...x, paid: true, stage: 3, orderId } : x)),
      orders: [order, ...st.orders],
      coupons: evaluation?.valid ? st.coupons.map((coupon) => coupon.id === evaluation.coupon.id ? { ...coupon, redemptions: [...coupon.redemptions, { mobile: s.customer.phone, customerName: s.customer.name, orderId, discountAmount: discount, redeemedAt: todayKey() }] } : coupon) : st.coupons,
    }))
    get().notify({ to: 'vendor', title: `Payment confirmed for ${reqId}`, body: 'You can begin production.', href: '/vendor/orders' })
    return true
  },
  advanceCustom: (reqId) => {
    const r = get().requests.find((x) => x.id === reqId)
    const order = get().orders.find((x) => x.customRequestId === reqId)
    if (!r || r.status !== 'locked' || !r.paid || !order || order.cancelled || r.stage >= 6) return
    const next = r.stage + 1
    set((s) => ({
      requests: s.requests.map((x) => (x.id === reqId ? { ...x, stage: next } : x)),
      orders: s.orders.map((o) => (o.customRequestId === reqId ? { ...o, stage: next, trackingId: next >= 5 ? `SR-PLACEHOLDER-${reqId.slice(3)}` : o.trackingId } : o)),
    }))
    get().notify({ to: 'customer', title: `Custom order update: ${CUSTOM_STAGES[next]}`, body: r.title, href: `/custom/${reqId}` })
  },
  addChange: (reqId, text) => {
    const r = get().requests.find((x) => x.id === reqId)
    const cleanText = text.trim()
    if (!r || r.status !== 'locked' || r.stage >= 5 || r.changes.length >= 3 || cleanText.length < 5) return
    set((s) => ({ requests: s.requests.map((x) => (x.id === reqId ? { ...x, changes: [...x.changes, { id: uid('ch'), text: cleanText, status: 'pending' }] } : x)) }))
    get().notify({ to: 'vendor', title: `Change request on ${reqId}`, body: cleanText, href: '/vendor/orders' })
  },
  decideChange: (reqId, changeId, decision) => {
    const request = get().requests.find((x) => x.id === reqId)
    const change = request?.changes.find((x) => x.id === changeId)
    if (!request || request.status !== 'locked' || !change || change.status !== 'pending') return
    set((s) => ({ requests: s.requests.map((x) => (x.id === reqId ? { ...x, changes: x.changes.map((c) => (c.id === changeId ? { ...c, status: decision } : c)) } : x)) }))
    get().notify({ to: 'customer', title: `Change request ${decision}`, body: `The artist ${decision} your change: “${change.text}”`, href: `/custom/${reqId}` })
  },

  submitApplication: (a) => {
    const id = uid('APP')
    set((s) => ({ applications: [{ ...a, id, status: 'pending', submittedAt: today() }, ...s.applications] }))
    get().notify({ to: 'admin', title: 'New vendor application', body: `${a.name} — ${a.craft}`, href: '/admin/vendors' })
    return id
  },
  decideApplication: (id, decision, terms = '') => {
    const app = get().applications.find((a) => a.id === id)
    if (!app || app.status !== 'pending') return
    const cleanTerms = terms.trim().slice(0, 500)
    set((s) => ({ applications: s.applications.map((a) => (a.id === id ? { ...a, status: decision, adminTerms: cleanTerms || undefined } : a)) }))
    if (decision === 'approved' && !get().vendors.some((v) => v.id === id)) {
      set((s) => ({
        vendors: [
          ...s.vendors,
          { id, name: app.name, craft: app.craft, location: app.location, image: '/images/artisan-2.png', rating: 0, reviews: 0, categories: app.categories, bio: `${app.craft} from ${app.location}.`, since: 2026 },
        ],
      }))
    }
    get().notify({ to: 'vendor', title: `Application ${decision}`, body: `${app.name} was ${decision} by Kaarivana.${cleanTerms ? ` Terms: ${cleanTerms}` : ''}`, href: '/vendor/status' })
  },
  vendorLogin: (vendorId) => set({ currentVendorId: vendorId }),
  vendorLogout: () => set({ currentVendorId: null }),
  saveProduct: (p) => {
    if (p.id) {
      set((s) => ({ products: s.products.map((x) => (x.id === p.id ? { ...x, ...p, id: x.id, price: x.price } : x)) }))
      return
    }
    const id = uid('p')
    set((s) => ({ products: [...s.products, { ...p, id, rating: 0, reviews: 0, status: 'pending' }] }))
    get().notify({ to: 'admin', title: 'Product awaiting approval', body: p.name, href: '/admin/products' })
  },
  updateStock: (productId, stock) => set((s) => ({ products: s.products.map((x) => (x.id === productId ? { ...x, stock: Math.max(0, stock) } : x)) })),
  decideProduct: (productId, decision, customerPrice, compareAtPrice) => {
    const product = get().products.find((x) => x.id === productId)
    if (!product || product.status !== 'pending') return false
    if (decision === 'approved' && (!Number.isSafeInteger(customerPrice) || !customerPrice || customerPrice > 5000000 || (compareAtPrice !== undefined && (!Number.isSafeInteger(compareAtPrice) || compareAtPrice <= customerPrice)))) return false
    set((s) => ({ products: s.products.map((x) => x.id === productId ? { ...x, status: decision, ...(decision === 'approved' ? { customerPrice, compareAtPrice } : {}) } : x) }))
    get().notify({ to: 'vendor', title: `Product ${decision}`, body: `${product.name} ${decision === 'approved' ? `is approved at a customer selling price of ₹${customerPrice}.` : 'was not approved.'}`, href: '/vendor/products' })
    return true
  },
  requestPriceRevision: (productId, newPrice, note) => {
    const pr = get().products.find((x) => x.id === productId)
    const active = get().priceRevisions.some((r) => r.productId === productId && ['pending', 'admin-countered', 'artist-countered'].includes(r.status))
    if (!pr || pr.status !== 'approved' || active || !Number.isSafeInteger(newPrice) || newPrice <= 0 || newPrice > 5000000 || newPrice === pr.price) return
    const cleanNote = note.trim().slice(0, 500)
    set((s) => ({ priceRevisions: [{ id: uid('PR'), productId, oldPrice: pr.price, newPrice, status: 'pending', note: cleanNote }, ...s.priceRevisions] }))
    get().notify({ to: 'admin', title: 'Price revision requested', body: `${pr.name}: ₹${pr.price} → ₹${newPrice}`, href: '/admin/pricing' })
  },
  decidePriceRevision: (id, decision) => {
    const rev = get().priceRevisions.find((r) => r.id === id)
    if (!rev || !['pending', 'artist-countered'].includes(rev.status)) return
    const acceptedPrice = rev.status === 'artist-countered' ? rev.artistCounterPrice : rev.newPrice
    set((s) => ({
      priceRevisions: s.priceRevisions.map((r) => (r.id === id ? { ...r, status: decision } : r)),
      products: decision === 'approved' && acceptedPrice ? s.products.map((x) => (x.id === rev.productId ? { ...x, price: acceptedPrice } : x)) : s.products,
    }))
    get().notify({ to: 'vendor', title: `Price revision ${decision}`, body: `Your requested artist price was ${decision}.`, href: '/vendor/products' })
  },
  counterPriceRevision: (id, price, terms) => {
    const rev = get().priceRevisions.find((r) => r.id === id)
    if (!rev || !['pending', 'artist-countered'].includes(rev.status) || !Number.isSafeInteger(price) || price < 1 || price > 5000000) return
    const cleanTerms = terms.trim().slice(0, 500)
    set((s) => ({ priceRevisions: s.priceRevisions.map((r) => r.id === id ? { ...r, status: 'admin-countered', adminCounterPrice: price, artistCounterPrice: undefined, adminTerms: cleanTerms || undefined } : r) }))
    get().notify({ to: 'vendor', title: 'Kaarivana proposed a revised price', body: `Admin proposal: ₹${price}${cleanTerms ? ` · ${cleanTerms}` : ''}`, href: '/vendor/products' })
  },
  respondPriceRevision: (id, decision, counterPrice) => {
    const rev = get().priceRevisions.find((r) => r.id === id)
    if (!rev || rev.status !== 'admin-countered') return
    if (decision === 'countered' && (!Number.isSafeInteger(counterPrice) || !counterPrice || counterPrice > 5000000)) return
    if (decision === 'accepted') {
      set((s) => ({ priceRevisions: s.priceRevisions.map((r) => r.id === id ? { ...r, status: 'approved' } : r), products: s.products.map((p) => p.id === rev.productId ? { ...p, price: rev.adminCounterPrice! } : p) }))
      get().notify({ to: 'admin', title: 'Artist accepted Kaarivana’s price', body: `Final artist purchase price: ₹${rev.adminCounterPrice}`, href: '/admin/pricing' })
    } else if (decision === 'countered') {
      set((s) => ({ priceRevisions: s.priceRevisions.map((r) => r.id === id ? { ...r, status: 'artist-countered', artistCounterPrice: counterPrice } : r) }))
      get().notify({ to: 'admin', title: 'Artist countered a price proposal', body: `Counter price: ₹${counterPrice}`, href: '/admin/pricing' })
    } else {
      set((s) => ({ priceRevisions: s.priceRevisions.map((r) => r.id === id ? { ...r, status: 'rejected' } : r) }))
      get().notify({ to: 'admin', title: 'Artist declined Kaarivana’s price', body: 'Price negotiation was declined.', href: '/admin/pricing' })
    }
  },
  requestCancellation: (orderId, reason) => {
    const s = get()
    const o = s.orders.find((x) => x.id === orderId)
    if (!o) return
    const req = s.requests.find((r) => r.id === o.customRequestId)
    const calc = computeCancellation(o, req, o.kind === 'custom' && (req?.stage ?? o.stage) === 3 ? 850 : 0)
    set((st) => ({
      cancellations: [
        {
          id: uid('CN'),
          orderId,
          reason,
          orderTotal: o.total,
          ...calc,
          status: 'pending',
          refundStatus: o.payment === 'prepaid' && calc.refund > 0 ? 'awaiting' : 'not-applicable',
          payment: o.payment,
        },
        ...st.cancellations,
      ],
    }))
    get().notify({ to: 'admin', title: 'Cancellation awaiting review', body: `${orderId} — ${reason}`, href: '/admin/cancellations' })
  },
  decideCancellation: (id, decision) => {
    const c = get().cancellations.find((x) => x.id === id)
    if (!c) return
    set((s) => ({
      cancellations: s.cancellations.map((x) => (x.id === id ? { ...x, status: decision, refundStatus: decision === 'rejected' ? 'not-applicable' : x.refundStatus } : x)),
      orders: decision === 'approved' ? s.orders.map((o) => (o.id === c.orderId ? { ...o, cancelled: true } : o)) : s.orders,
    }))
    get().notify({ to: 'customer', title: `Cancellation ${decision}`, body: decision === 'approved' && c.refund > 0 && c.payment === 'prepaid' ? `Refund of ₹${c.refund.toLocaleString('en-IN')} will be initiated after verification.` : `Order ${c.orderId}`, href: '/account' })
  },
  initiateRefund: (id) => {
    const cancellation = get().cancellations.find((item) => item.id === id)
    if (!cancellation || cancellation.status !== 'approved' || cancellation.payment !== 'prepaid' || cancellation.refundStatus !== 'awaiting' || cancellation.refund <= 0) {
      get().toast({ title: 'Refund cannot be initiated', body: 'Approve the eligible prepaid cancellation and verify the amount first.', tone: 'error' })
      return
    }
    set((s) => ({ cancellations: s.cancellations.map((x) => (x.id === id ? { ...x, refundStatus: 'initiated' } : x)) }))
    get().toast({ title: 'Refund initiated (simulated)', body: 'No real payment gateway is connected.', tone: 'success' })
  },
  setPayout: (id, status) => set((s) => ({ payouts: s.payouts.map((p) => (p.id === id ? { ...p, status } : p)) })),
  setReviewStatus: (id, status) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === id ? { ...r, status } : r)) })),
  toggleFeatured: (vendorId) => set((s) => ({ featured: s.featured.includes(vendorId) ? s.featured.filter((f) => f !== vendorId) : [...s.featured, vendorId] })),
  saveCoupon: (input) => {
    const code = input.code.trim().toUpperCase()
    const name = input.name.trim()
    const description = input.description.trim()
    const existing = input.id ? get().coupons.find((coupon) => coupon.id === input.id) : undefined
    const duplicateCode = get().coupons.some((coupon) => coupon.id !== input.id && coupon.code.toUpperCase() === code)
    const validMobile = input.customerRestriction !== 'specific' || /^[6-9]\d{9}$/.test(input.customerMobile ?? '')
    if (!/^[A-Z0-9_-]{3,24}$/.test(code) || !name || name.length > 80 || description.length > 240 || duplicateCode || !validMobile) return false
    if (!Number.isSafeInteger(input.discountValue) || input.discountValue < 1 || input.discountValue > (input.discountType === 'percentage' ? 100 : 5000000)) return false
    if (!Number.isSafeInteger(input.minimumOrderValue) || input.minimumOrderValue < 0 || input.minimumOrderValue > 5000000) return false
    if (input.maximumDiscount !== undefined && (!Number.isSafeInteger(input.maximumDiscount) || input.maximumDiscount < 1 || input.maximumDiscount > 5000000)) return false
    if (input.discountType === 'percentage' && input.maximumDiscount === undefined) return false
    if (input.maximumUsage !== undefined && (!Number.isSafeInteger(input.maximumUsage) || input.maximumUsage < 1)) return false
    if (input.maximumUsagePerCustomer !== undefined && (!Number.isSafeInteger(input.maximumUsagePerCustomer) || input.maximumUsagePerCustomer < 1)) return false
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startsAt) || !/^\d{4}-\d{2}-\d{2}$/.test(input.expiresAt) || input.startsAt > input.expiresAt) return false
    if (existing && input.maximumUsage !== undefined && input.maximumUsage < existing.redemptions.length) return false
    const coupon: Coupon = { ...input, id: existing?.id ?? uid('CPN'), code, name, description, customerMobile: input.customerRestriction === 'specific' ? input.customerMobile : undefined, createdFrom: existing?.createdFrom ?? 'admin', redemptions: existing?.redemptions ?? [] }
    set((state) => ({ coupons: existing ? state.coupons.map((item) => item.id === existing.id ? coupon : item) : [coupon, ...state.coupons] }))
    return true
  },
  toggleCoupon: (couponId, active) => set((state) => ({ coupons: state.coupons.map((coupon) => coupon.id === couponId ? { ...coupon, active } : coupon) })),
}))

type KVSelector<T> = (state: State & Actions) => T

type KVHook = {
  <T = State & Actions>(selector?: KVSelector<T>): T
  getState: typeof useKVStore.getState
  setState: typeof useKVStore.setState
  subscribe: typeof useKVStore.subscribe
}

export const useKV = Object.assign(
  <T = State & Actions>(selector?: KVSelector<T>) =>
    useKVStore(useShallow(selector ?? ((state) => state as T))),
  {
    getState: useKVStore.getState,
    setState: useKVStore.setState,
    subscribe: useKVStore.subscribe,
  },
) as KVHook
