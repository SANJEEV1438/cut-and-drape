import { AdminShell } from '@/components/admin/AdminShell';
import { CustomerProfile } from '@/components/admin/CustomerProfile';

export default function AdminCustomersPage() {
  return (
    <AdminShell title="Customers & Loyalty Points">
      <CustomerProfile />
    </AdminShell>
  );
}
