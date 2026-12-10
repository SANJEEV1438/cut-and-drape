import { BillsList } from '@/components/admin/BillsList';

export default function AdminBillsPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Billing &amp; Invoices
      </h1>
      <div className="mt-6">
        <BillsList />
      </div>
    </div>
  );
}
