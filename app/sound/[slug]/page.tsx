import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SoundLab from "@/components/SoundLab";
import { getPageData } from "@/lib/page-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPageData().exhausts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getPageData().exhausts.find((e) => e.slug === slug);
  if (!item) return {};
  const title = `${item.name} Sound on ${item.recordedOn} | 98Auto Sound Lab`;
  const description = `Hear the ${item.name} exhaust on a ${item.recordedOn} and compare it with other setups.`;
  const url = `/sound/${slug}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images: item.image ? [item.image] : undefined },
  };
}

export default async function SoundPage({ params }: Props) {
  const { slug } = await params;
  const data = getPageData();
  if (!data.exhausts.some((e) => e.slug === slug)) notFound();
  return <SoundLab {...data} focus={slug} />;
}
