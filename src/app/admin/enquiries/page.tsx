import { AdminShell } from '@/components/admin/AdminShell';
import { EnquiriesInbox } from '@/components/admin/EnquiriesInbox';

export default function AdminEnquiriesPage() {
  return (
    <AdminShell title="Enquiries Inbox">
      <EnquiriesInbox />
    </AdminShell>
  );
}
