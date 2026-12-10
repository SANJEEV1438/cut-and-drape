import { SettingsEditor } from '@/components/admin/SettingsEditor';

export default function AdminSettingsPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Shop Settings
      </h1>
      <div className="mt-6">
        <SettingsEditor />
      </div>
    </div>
  );
}
