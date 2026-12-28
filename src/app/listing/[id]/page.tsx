import type { Metadata } from 'next'
import { ListingView } from '@/components/ListingView'
import { seedListings } from '@/data/listings'

type Props = { params: Promise<{ id: string }> }

export const generateStaticParams = () => seedListings.map(({ id }) => ({ id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const l = seedListings.find((x) => x.id === id)
  return l ? { title: l.title, description: l.description } : { title: 'آگهی' }
}

export default async function ListingPage({ params }: Props) {
  // The user's own listings live in the browser, so "not found" is decided there.
  return <ListingView id={(await params).id} />
}
