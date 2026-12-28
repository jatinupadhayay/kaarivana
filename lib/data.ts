export type Category = { id: string; name: string; image: string; blurb: string }
export type Vendor = {
  id: string
  name: string
  craft: string
  location: string
  image: string
  rating: number
  reviews: number
  categories: string[]
  bio: string
  since: number
}
export type ProductStatus = 'approved' | 'pending' | 'rejected'
export type Product = {
  id: string
  name: string
  price: number
  customerPrice?: number
  compareAtPrice?: number
  video?: string
  vendorId: string
  categoryId: string
  image: string
  rating: number
  reviews: number
  stock: number
  customizable: boolean
  customOptions: string[]
  description: string
  tags: string[]
  status: ProductStatus
  material: string
  madeToOrder?: boolean
}

export const categories: Category[] = [
  { id: 'textiles', name: 'Handloom & Textiles', image: '/images/textiles.png', blurb: 'Ajrakh, Ikat, Chanderi' },
  { id: 'pottery', name: 'Terracotta & Pottery', image: '/images/pottery.png', blurb: 'Khurja, Molela, Longpi' },
  { id: 'brass', name: 'Metal & Dhokra', image: '/images/brass.png', blurb: 'Lost-wax brass casting' },
  { id: 'painting', name: 'Folk Paintings', image: '/images/painting.png', blurb: 'Madhubani, Gond, Pattachitra' },
  { id: 'jewellery', name: 'Tribal Jewellery', image: '/images/jewellery.png', blurb: 'Oxidised silver, beadwork' },
  { id: 'woodcraft', name: 'Woodcraft & Toys', image: '/images/woodcraft.png', blurb: 'Channapatna, Sheesham' },
  { id: 'basketry', name: 'Cane & Basketry', image: '/images/basketry.png', blurb: 'Sabai grass, bamboo' },
]

export const vendors: Vendor[] = [
  {
    id: 'v1',
    name: 'Kamala Devi Weaves',
    craft: 'Handloom weaver',
    location: 'Bhuj, Gujarat',
    image: '/images/artisan-1.png',
    rating: 4.9,
    reviews: 312,
    categories: ['textiles'],
    bio: 'Third-generation Ajrakh block printer and weaver working with natural indigo and madder dyes.',
    since: 2021,
  },
  {
    id: 'v2',
    name: 'Ramesh Prajapati Studio',
    craft: 'Master potter',
    location: 'Khurja, Uttar Pradesh',
    image: '/images/artisan-2.png',
    rating: 4.8,
    reviews: 241,
    categories: ['pottery', 'basketry'],
    bio: 'Wheel-thrown terracotta and glazed stoneware fired in a wood kiln built by his grandfather.',
    since: 2022,
  },
  {
    id: 'v3',
    name: 'Mithila by Sunita',
    craft: 'Madhubani painter',
    location: 'Madhubani, Bihar',
    image: '/images/artisan-3.png',
    rating: 4.9,
    reviews: 188,
    categories: ['painting', 'woodcraft'],
    bio: 'Hand-painted Madhubani on handmade paper and wood using natural pigments and bamboo nibs.',
    since: 2022,
  },
  {
    id: 'v4',
    name: 'Bastar Dhokra Collective',
    craft: 'Dhokra metal casters',
    location: 'Kondagaon, Chhattisgarh',
    image: '/images/artisan-4.png',
    rating: 4.7,
    reviews: 156,
    categories: ['brass', 'jewellery'],
    bio: 'A collective of 14 tribal metalsmiths keeping the 4,000-year-old lost-wax tradition alive.',
    since: 2023,
  },
]

const p = (x: Omit<Product, 'status'> & { status?: ProductStatus }): Product => ({ ...x, status: 'approved', customerPrice: x.customerPrice ?? x.price })

export const seedProducts: Product[] = [
  p({ id: 'p1', name: 'Ajrakh Indigo Cotton Saree', price: 6450, vendorId: 'v1', categoryId: 'textiles', image: '/images/textiles.png', rating: 4.9, reviews: 84, stock: 6, customizable: true, customOptions: ['Blouse piece colour', 'Fall & pico finishing', 'Gift wrapping'], description: 'Hand block printed over 14 days using natural indigo and alizarin. Each saree carries slight irregularities that mark it as truly handmade.', tags: ['ajrakh', 'saree', 'natural-dye'], material: 'Mul cotton' }),
  p({ id: 'p2', name: 'Molela Terracotta Vase Set', price: 2180, vendorId: 'v2', categoryId: 'pottery', image: '/images/pottery.png', rating: 4.8, reviews: 62, stock: 12, customizable: false, customOptions: [], description: 'A set of three wheel-thrown vases with hand-painted lime motifs. Food-safe inner glaze.', tags: ['vase', 'terracotta', 'home-decor'], material: 'Terracotta clay' }),
  p({ id: 'p3', name: 'Dhokra Tribal Dancer Figurine', price: 3890, vendorId: 'v4', categoryId: 'brass', image: '/images/brass.png', rating: 4.7, reviews: 41, stock: 3, customizable: true, customOptions: ['Height (6" / 9" / 12")', 'Engraved base plate'], description: 'Cast using the lost-wax process. No two figurines are the same because every wax model is hand-shaped.', tags: ['dhokra', 'brass', 'figurine'], material: 'Brass alloy' }),
  p({ id: 'p4', name: 'Madhubani Fish & Peacock Panel', price: 4200, vendorId: 'v3', categoryId: 'painting', image: '/images/painting.png', rating: 5.0, reviews: 37, stock: 2, customizable: true, customOptions: ['Frame (none / teak / bamboo)', 'Size A3 / A2', 'Personal inscription'], description: 'Painted with bamboo nibs and natural pigments on handmade paper. Symbolises prosperity and love.', tags: ['madhubani', 'wall-art'], material: 'Handmade paper' }),
  p({ id: 'p5', name: 'Oxidised Silver Jhumka Set', price: 1650, vendorId: 'v4', categoryId: 'jewellery', image: '/images/jewellery.png', rating: 4.6, reviews: 98, stock: 18, customizable: false, customOptions: [], description: 'Hand-hammered jhumkas paired with a seed-bead tribal necklace. Nickel-free hooks.', tags: ['jhumka', 'silver', 'tribal'], material: 'Oxidised silver' }),
  p({ id: 'p6', name: 'Channapatna Lacquer Toy Set', price: 1290, vendorId: 'v3', categoryId: 'woodcraft', image: '/images/woodcraft.png', rating: 4.8, reviews: 112, stock: 0, customizable: false, customOptions: [], description: 'Ivory-wood toys turned on a lathe and coloured with vegetable lacquer. Child-safe.', tags: ['toys', 'channapatna', 'kids'], material: 'Hale wood' }),
  p({ id: 'p7', name: 'Sabai Grass Storage Baskets', price: 980, vendorId: 'v2', categoryId: 'basketry', image: '/images/basketry.png', rating: 4.5, reviews: 54, stock: 24, customizable: true, customOptions: ['Set of 2 / 3', 'Natural or dyed rim'], description: 'Coiled and hand-stitched by women weavers of Mayurbhanj. Sturdy enough for everyday use.', tags: ['basket', 'storage', 'eco'], material: 'Sabai grass' }),
  p({ id: 'p8', name: 'Hand-painted Wooden Nameplate', price: 2400, vendorId: 'v3', categoryId: 'woodcraft', image: '/images/custom.png', rating: 4.9, reviews: 29, stock: 5, customizable: true, customOptions: ['Name & house number', 'Madhubani or Gond border', 'Size'], description: 'Seasoned mango wood nameplate painted with your choice of folk border. Weather-sealed.', tags: ['nameplate', 'personalised'], material: 'Mango wood', madeToOrder: true }),
  { id: 'p-demo-pending', name: 'Demo listing: Terracotta Diya Set', price: 150, vendorId: 'v2', categoryId: 'pottery', image: '/images/pottery.png', rating: 0, reviews: 0, stock: 10, customizable: false, customOptions: [], description: 'Sample pending listing for demonstrating vendor price review and customer price approval.', tags: ['demo', 'terracotta', 'diya'], status: 'pending', material: 'Terracotta clay' },
]

export const team = [
  { name: 'Ananya Rao', role: 'Founder & CEO', image: '/images/artisan-3.png' },
  { name: 'Vikram Sethi', role: 'Head of Artisan Partnerships', image: '/images/artisan-4.png' },
  { name: 'Meera Iyer', role: 'Design & Quality Lead', image: '/images/artisan-1.png' },
]

export const READY_STAGES = ['Order placed', 'Accepted', 'Processing', 'Pickup scheduled', 'Out for delivery', 'Delivered'] as const
export const CUSTOM_STAGES = [
  'Request submitted',
  'Waiting for artists',
  'Accepted',
  'Under production',
  'Production complete',
  'Pickup / Shipping',
  'Delivered',
] as const

export const REJECTION_REASONS = [
  'Price too low',
  'Not my craft speciality',
  'Timeline not feasible',
  'Material unavailable',
  'Other',
]

export const CUSTOM_OTHER_CATEGORY = { id: 'other', name: 'Other', image: '/images/custom.png', blurb: 'Tell us what kind of craft you have in mind' }
export const getVendor = (id: string) => vendors.find((v) => v.id === id)
export const getCategory = (id: string) => id === CUSTOM_OTHER_CATEGORY.id ? CUSTOM_OTHER_CATEGORY : categories.find((c) => c.id === id)
export const getCustomerPrice = (product: Product) => product.customerPrice ?? product.price
