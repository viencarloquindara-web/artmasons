import type { Metadata } from 'next';
import { buildPageMetadata } from '../../lib/seo';

function formatCategoryName(slug: string): string {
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
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const name = formatCategoryName(category);
  return buildPageMetadata({
    title: `${name} Oil Paintings | Hand-Painted Art Collection · Art Masons`,
    description: `Discover curated ${name.toLowerCase()} oil paintings, hand-painted to order on 100% pure linen canvas for collectors and bespoke interiors.`,
    path: `/popular-art/${category}`,
  });
}

export default function PopularCategoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}

