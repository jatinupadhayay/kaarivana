import { ArtistStore } from '@/components/shop/artists'

export default async function ArtistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ArtistStore id={id} />
}
