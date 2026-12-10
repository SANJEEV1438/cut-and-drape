import { PriceListEditor } from '@/components/admin/PriceListEditor';

export default function AdminPricesPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Price List Editor
      </h1>
      <div className="mt-6">
        <PriceListEditor />
      </div>
    </div>
  );
}
