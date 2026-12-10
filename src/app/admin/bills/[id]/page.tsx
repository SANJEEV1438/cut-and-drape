import { BillDetailAdmin } from '@/components/admin/BillDetailAdmin';
import { getServicesWithPrices, getShopSettings } from '@/lib/data';

export default async function AdminBillDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ items }, settings] = await Promise.all([
    getServicesWithPrices(),
    getShopSettings(),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Bill Details
      </h1>
      <div className="mt-6">
        <BillDetailAdmin billId={id} priceItems={items} settings={settings} />
      </div>
    </div>
  );
}
