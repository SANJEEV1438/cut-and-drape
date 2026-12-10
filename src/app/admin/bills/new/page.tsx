import { BillBuilder } from '@/components/admin/BillBuilder';
import { getServicesWithPrices } from '@/lib/data';

export default async function NewBillPage() {
  const { items } = await getServicesWithPrices();

  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Create Bill
      </h1>
      <div className="mt-6">
        <BillBuilder priceItems={items} />
      </div>
    </div>
  );
}
