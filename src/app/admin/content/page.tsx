import { ContentEditor } from '@/components/admin/ContentEditor';

export default function AdminContentPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Testimonials &amp; About
      </h1>
      <div className="mt-6">
        <ContentEditor />
      </div>
    </div>
  );
}
