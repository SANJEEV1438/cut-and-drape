import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DesignDetail } from '@/components/public/DesignDetail';
import { getDesignBySlug, getShopSettings } from '@/lib/data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const design = await getDesignBySlug(slug);
  if (!design) return { title: 'Design Not Found' };
  return {
    title: design.title,
    description: `${design.title}${design.fabric ? ` · ${design.fabric}` : ''} — Bespoke embroidery at Cut & Drape.`,
  };
}

export default async function DesignDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [design, settings] = await Promise.all([getDesignBySlug(slug), getShopSettings()]);

  if (!design) {
    notFound();
  }

  return <DesignDetail design={design} phone={settings.phone} />;
}
