import { Intro } from '@/components/home/intro'
import { AboutTeam, ArtistsStrip, CategoryRail, CustomCTA, FeaturedProducts, Hero, Trust } from '@/components/home/sections'

export default function HomePage() {
  return (
    <>
      <Intro />
      <Hero />
      <Trust />
      <CategoryRail />
      <FeaturedProducts />
      <CustomCTA />
      <ArtistsStrip />
      <AboutTeam />
    </>
  )
}
