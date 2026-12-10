import { AdminShell } from '@/components/admin/AdminShell';
import { BillBuilder } from '@/components/admin/BillBuilder';
import { getServicesWithPrices } from '@/lib/data';

export default async function NewBillPage() {
  const { items } = await getServicesWithPrices();

  return (
    <AdminShell title="Create Bill">
      <BillBuilder priceItems={items} />
    </AdminShell>
  );
}
