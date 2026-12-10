import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateBillTotals,
  calculateLineTotal,
  calculateMaxRedeemablePoints,
} from '@/lib/billing/calculations';

test('calculateLineTotal rounds base + per-unit addons', () => {
  const total = calculateLineTotal(2, 450, [{ name: 'Piping', price: 50 }]);
  assert.equal(total, 1000);
});

test('calculateMaxRedeemablePoints enforces 100-pt blocks and 20% cap', () => {
  // 20% of 1000 = 200 => 4 blocks of 100 pts (₹200 off)
  assert.equal(calculateMaxRedeemablePoints(1000, 1000), 400);
  // 20% of 600 = 120 => max 2 blocks of 100 pts (₹100 off)
  assert.equal(calculateMaxRedeemablePoints(600, 500), 200);
});

test('calculateBillTotals computes rounded subtotal, loyalty discount, total, and points earned', () => {
  const result = calculateBillTotals({
    items: [{ quantity: 1, unit_price: 1000, addons: [] }],
    pointsToRedeem: 200,
    availablePoints: 500,
  });

  assert.equal(result.subtotal, 1000);
  assert.equal(result.pointsRedeemed, 200);
  assert.equal(result.loyaltyDiscount, 100);
  assert.equal(result.total, 900);
  assert.equal(result.pointsEarned, 90); // 1 pt per ₹10 of ₹900 total
});
