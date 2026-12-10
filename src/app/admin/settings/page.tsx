import { AdminShell } from '@/components/admin/AdminShell';
import { SettingsEditor } from '@/components/admin/SettingsEditor';

export default function AdminSettingsPage() {
  return (
    <AdminShell title="Shop Settings">
      <SettingsEditor />
    </AdminShell>
  );
}
