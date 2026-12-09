import type { Metadata } from 'next';
import { buildPageMetadata } from '../../lib/seo';

function formatSlugName(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ artist: string }>;
}): Promise<Metadata> {
  const { artist } = await params;
  const artistName = formatSlugName(artist);
  return buildPageMetadata({
    title: `${artistName} Oil Paintings | Bespoke Hand-Painted Reproductions · Art Masons`,
    description: `Explore hand-painted oil painting reproductions inspired by ${artistName}. Museum-grade craftsmanship on 100% linen canvas by Art Masons.`,
    path: `/artists-a-z/${artist}`,
  });
}

export default function ArtistDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}

