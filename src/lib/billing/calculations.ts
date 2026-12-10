import type { BillAddon } from '@/types/database';

export interface DraftBillItem {
  price_item_id: string | null;
  item_name_en: string;
  quantity: number;
  description: string;
  unit_price: number;
  addons: BillAddon[];
}

export function calculateLineTotal(
  quantity: number,
  unitPrice: number,
  addons: BillAddon[] = []
): number {
  const qty = Math.max(1, Math.round(quantity));
  const base = qty * Math.max(0, unitPrice);
  const addonsSum =
    addons.reduce((sum, a) => sum + Math.max(0, Number(a.price) || 0), 0) * qty;
  return Math.round(base + addonsSum);
}

export function calculateMaxRedeemablePoints(subtotal: number, availablePoints: number): number {
  const maxDiscountRupees = Math.floor(subtotal * 0.2);
  const maxBlocksByCap = Math.floor(maxDiscountRupees / 50);
  const maxBlocksByBalance = Math.floor(Math.max(0, availablePoints) / 100);
  return Math.max(0, Math.min(maxBlocksByCap, maxBlocksByBalance) * 100);
}

export function calculateBillTotals(params: {
  items: Array<{ quantity: number; unit_price: number; addons?: BillAddon[] }>;
  pointsToRedeem: number;
  availablePoints: number;
}) {
  const subtotal = Math.round(
    params.items.reduce(
      (sum, item) => sum + calculateLineTotal(item.quantity, item.unit_price, item.addons ?? []),
      0
    )
  );

  const maxRedeemable = calculateMaxRedeemablePoints(subtotal, params.availablePoints);
  const requestedBlocks = Math.floor(Math.max(0, params.pointsToRedeem) / 100) * 100;
  const pointsRedeemed = Math.min(requestedBlocks, maxRedeemable);
  const loyaltyDiscount = Math.round((pointsRedeemed / 100) * 50);

  const total = Math.max(0, Math.round(subtotal - loyaltyDiscount));
  const pointsEarned = Math.floor(total / 10);

  return {
    subtotal,
    pointsRedeemed,
    loyaltyDiscount,
    total,
    pointsEarned,
    maxRedeemable,
  };
}
