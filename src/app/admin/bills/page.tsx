import { AdminShell } from '@/components/admin/AdminShell';
import { BillsList } from '@/components/admin/BillsList';

export default function AdminBillsPage() {
  return (
    <AdminShell title="Billing & Invoices">
      <BillsList />
    </AdminShell>
  );
}
