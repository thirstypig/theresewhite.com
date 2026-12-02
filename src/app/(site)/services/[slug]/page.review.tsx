// Review copy only (page.review.tsx is a page only when SITE_MODE=review; see next.config.ts).
// One page per service at /services/<slug>/, from src/review/services.tsx.
import { notFound } from "next/navigation";
import { SERVICE_PAGES, ServiceDraftPage, servicePageMetadata } from "@/review/services";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_PAGES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SERVICE_PAGES.find((x) => x.slug === slug);
  return s ? servicePageMetadata(s) : {};
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SERVICE_PAGES.find((x) => x.slug === slug);
  if (!s) notFound();
  return <ServiceDraftPage service={s} />;
}
