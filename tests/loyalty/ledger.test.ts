import assert from 'node:assert/strict';
import test from 'node:test';
import { getLocalStore } from '@/lib/billing/local-store';
import {
  earnPointsForBill,
  expireOldPoints,
  getAvailablePointsBalance,
  redeemPointsFIFO,
  reverseBillPoints,
} from '@/lib/loyalty/ledger';

test('FIFO redemption, reversal, and expiry in points ledger', async () => {
  const store = getLocalStore();
  store.pointsLedger.length = 0;

  const customerId = 'cust-test-1';

  await earnPointsForBill({ customerId, billId: 'bill-1', pointsEarned: 150 });
  await earnPointsForBill({ customerId, billId: 'bill-2', pointsEarned: 100 });

  assert.equal(await getAvailablePointsBalance(customerId), 250);

  const redeemed = await redeemPointsFIFO({
    customerId,
    billId: 'bill-3',
    pointsToRedeem: 200,
  });
  assert.equal(redeemed, 200);
  assert.equal(await getAvailablePointsBalance(customerId), 50);

  // Reversing bill-2 should zero its earn row
  await reverseBillPoints({ customerId, billId: 'bill-2' });
  assert.equal(await getAvailablePointsBalance(customerId), 0);

  // Force an expired earn row and verify expireOldPoints clears it
  store.pointsLedger.push({
    id: 'pl-old',
    customer_id: customerId,
    bill_id: 'bill-old',
    type: 'earn',
    points: 80,
    remaining_points: 80,
    expires_at: new Date(Date.now() - 86_400_000).toISOString(),
    note: 'Old earn',
    created_at: new Date(Date.now() - 9_000_000_000).toISOString(),
  });
  const expiredCount = await expireOldPoints();
  assert.equal(expiredCount, 1);
  assert.equal(await getAvailablePointsBalance(customerId), 0);
});
