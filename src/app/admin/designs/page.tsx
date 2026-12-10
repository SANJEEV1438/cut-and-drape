import { DesignManager } from '@/components/admin/DesignManager';

export default function AdminDesignsPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Designs &amp; Gallery
      </h1>
      <div className="mt-6">
        <DesignManager />
      </div>
    </div>
  );
}
