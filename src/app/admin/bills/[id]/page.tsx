import { AdminShell } from '@/components/admin/AdminShell';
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
    <AdminShell title="Bill Details">
      <BillDetailAdmin billId={id} priceItems={items} settings={settings} />
    </AdminShell>
  );
}
