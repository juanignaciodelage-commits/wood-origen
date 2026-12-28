import { notFound } from "next/navigation";
import { isAppError } from "@/core/domain/shared/errors";
import { ProductDetail } from "@/features/site/ProductDetail";
import { requireAdmin } from "@/lib/http";
import { getCatalog } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function ProductPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
  } catch (error) {
    if (isAppError(error) && error.code === "unauthorized") notFound();
    throw error;
  }
  const { id } = await params;
  const catalog = await getCatalog();
  return <ProductDetail product={catalog.previewProduct(id)} preview />;
}
