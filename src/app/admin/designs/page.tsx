import { AdminShell } from '@/components/admin/AdminShell';
import { DesignManager } from '@/components/admin/DesignManager';

export default function AdminDesignsPage() {
  return (
    <AdminShell title="Designs & Gallery">
      <DesignManager />
    </AdminShell>
  );
}
