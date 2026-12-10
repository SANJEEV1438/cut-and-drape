import { AdminShell } from '@/components/admin/AdminShell';
import { PriceListEditor } from '@/components/admin/PriceListEditor';

export default function AdminPricesPage() {
  return (
    <AdminShell title="Price List Editor">
      <PriceListEditor />
    </AdminShell>
  );
}
