import type { Product } from '@/lib/data'

export type CouponDiscountType = 'percentage' | 'fixed'
export type CouponOrderType = 'ready' | 'custom' | 'both'
export type Coupon = {
  id: string
  code: string
  name: string
  description: string
  discountType: CouponDiscountType
  discountValue: number
  minimumOrderValue: number
  maximumDiscount?: number
  startsAt: string
  expiresAt: string
  maximumUsage?: number
  maximumUsagePerCustomer?: number
  applicableCategories: string[] | 'all'
  applicableOrderType: CouponOrderType
  customerRestriction: 'all' | 'specific'
  customerMobile?: string
  active: boolean
  createdFrom: 'admin' | 'referral' | 'spin-wheel' | 'seasonal' | 'reward'
  redemptions: { mobile: string; customerName: string; orderId: string; discountAmount: number; redeemedAt: string }[]
}

export type CouponContext = {
  subtotal: number
  mobile: string
  orderType: Exclude<CouponOrderType, 'both'>
  products: Pick<Product, 'categoryId'>[]
}

export type CouponEvaluation = { valid: true; coupon: Coupon; discountAmount: number } | { valid: false; error: string }

const dateKey = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function evaluateCoupon(coupons: Coupon[], rawCode: string, context: CouponContext): CouponEvaluation {
  const code = rawCode.trim().toUpperCase()
  const coupon = coupons.find((item) => item.code.toUpperCase() === code)
  if (!coupon) return { valid: false, error: 'We couldn’t find that coupon. Check the code and try again.' }
  if (!coupon.active) return { valid: false, error: 'This coupon is currently inactive.' }
  const today = dateKey()
  if (today < coupon.startsAt) return { valid: false, error: `This offer starts on ${coupon.startsAt}.` }
  if (today > coupon.expiresAt) return { valid: false, error: 'This coupon has expired.' }
  if (coupon.applicableOrderType !== 'both' && coupon.applicableOrderType !== context.orderType) {
    return { valid: false, error: `This coupon is only valid on ${coupon.applicableOrderType === 'ready' ? 'ready-made' : 'custom'} orders.` }
  }
  if (coupon.applicableCategories !== 'all' && !context.products.some((product) => coupon.applicableCategories.includes(product.categoryId))) {
    return { valid: false, error: 'This coupon doesn’t apply to the products in your order.' }
  }
  if (context.subtotal < coupon.minimumOrderValue) return { valid: false, error: `Add ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(coupon.minimumOrderValue - context.subtotal)} more to use this coupon.` }
  if (coupon.customerRestriction === 'specific' && context.mobile !== coupon.customerMobile) {
    return { valid: false, error: 'This coupon is reserved for a different customer account.' }
  }
  if (coupon.maximumUsage !== undefined && coupon.redemptions.length >= coupon.maximumUsage) return { valid: false, error: 'This coupon has reached its total redemption limit.' }
  if (coupon.maximumUsagePerCustomer !== undefined && coupon.redemptions.filter((item) => item.mobile === context.mobile).length >= coupon.maximumUsagePerCustomer) {
    return { valid: false, error: 'You’ve reached the usage limit for this coupon.' }
  }
  const rawDiscount = coupon.discountType === 'percentage' ? Math.round(context.subtotal * coupon.discountValue / 100) : coupon.discountValue
  const discountAmount = Math.min(rawDiscount, coupon.maximumDiscount ?? Number.MAX_SAFE_INTEGER, context.subtotal)
  if (discountAmount <= 0) return { valid: false, error: 'This coupon can’t be applied to the current order.' }
  return { valid: true, coupon, discountAmount }
}

export const seedCoupons: Coupon[] = [
  {
    id: 'CPN-LOOM10', code: 'LOOM10', name: 'A little off your first weave', description: '10% off handloom and textile pieces.', discountType: 'percentage', discountValue: 10,
    minimumOrderValue: 2000, maximumDiscount: 500, startsAt: '2026-10-01', expiresAt: '2027-03-31', maximumUsage: 250, maximumUsagePerCustomer: 1,
    applicableCategories: ['textiles'], applicableOrderType: 'ready', customerRestriction: 'all', active: true, createdFrom: 'admin',
    redemptions: [
      { mobile: '9988112233', customerName: 'Kavya Iyer', orderId: 'KV-25018', discountAmount: 500, redeemedAt: '2026-12-14' },
      { mobile: '9988776655', customerName: 'Aarav Mehta', orderId: 'KV-24972', discountAmount: 420, redeemedAt: '2026-12-11' },
      { mobile: '9123456789', customerName: 'Nisha Kulkarni', orderId: 'KV-24894', discountAmount: 500, redeemedAt: '2026-12-06' },
    ],
  },
  {
    id: 'CPN-KAARI150', code: 'KAARI150', name: 'A welcome from our makers', description: '₹150 off your next eligible order.', discountType: 'fixed', discountValue: 150,
    minimumOrderValue: 1500, startsAt: '2026-12-01', expiresAt: '2027-06-30', maximumUsage: 500, maximumUsagePerCustomer: 1,
    applicableCategories: 'all', applicableOrderType: 'both', customerRestriction: 'specific', customerMobile: '9876543210', active: true, createdFrom: 'admin',
    redemptions: [{ mobile: '9988776655', customerName: 'Aarav Mehta', orderId: 'KV-24911', discountAmount: 150, redeemedAt: '2026-12-09' }],
  },
  {
    id: 'CPN-FESTIVE25', code: 'FESTIVE25', name: 'Festive craft edit', description: 'A past seasonal offer for our festival collection.', discountType: 'percentage', discountValue: 25,
    minimumOrderValue: 3000, maximumDiscount: 800, startsAt: '2026-10-01', expiresAt: '2026-11-30', maximumUsage: 120, maximumUsagePerCustomer: 1,
    applicableCategories: 'all', applicableOrderType: 'both', customerRestriction: 'all', active: true, createdFrom: 'seasonal',
    redemptions: [{ mobile: '9876543210', customerName: 'Diya Sharma', orderId: 'KV-24706', discountAmount: 800, redeemedAt: '2026-10-22' }],
  },
  {
    id: 'CPN-ARTISAN50', code: 'ARTISAN50', name: 'Artisan appreciation', description: 'A draft offer ready for activation.', discountType: 'fixed', discountValue: 50,
    minimumOrderValue: 1000, startsAt: '2026-12-01', expiresAt: '2027-01-31', maximumUsage: 100, maximumUsagePerCustomer: 1,
    applicableCategories: 'all', applicableOrderType: 'both', customerRestriction: 'all', active: false, createdFrom: 'admin', redemptions: [],
  },
]
