import { AdminShell } from '@/components/admin/AdminShell';
import { ContentEditor } from '@/components/admin/ContentEditor';

export default function AdminContentPage() {
  return (
    <AdminShell title="Testimonials & About">
      <ContentEditor />
    </AdminShell>
  );
}
