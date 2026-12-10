import { CustomerProfile } from '@/components/admin/CustomerProfile';

export default function AdminCustomersPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Customers &amp; Loyalty Points
      </h1>
      <div className="mt-6">
        <CustomerProfile />
      </div>
    </div>
  );
}
