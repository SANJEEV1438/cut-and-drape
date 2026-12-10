import { EnquiriesInbox } from '@/components/admin/EnquiriesInbox';

export default function AdminEnquiriesPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Enquiries Inbox
      </h1>
      <div className="mt-6">
        <EnquiriesInbox />
      </div>
    </div>
  );
}
