import { SHOP_DEFAULTS, buildWhatsAppUrl, formatRupees } from '@/lib/constants';

export function buildGeneralWhatsAppLink(phone: string = SHOP_DEFAULTS.phone): string {
  return buildWhatsAppUrl(
    phone,
    'Hello Cut & Drape, I would like to enquire about tailoring / embroidery.'
  );
}

export function buildOrderDesignWhatsAppLink(
  designTitle: string,
  phone: string = SHOP_DEFAULTS.phone
): string {
  return buildWhatsAppUrl(
    phone,
    `Hello Cut & Drape, I would like to order this design: "${designTitle}".`
  );
}

export function buildEnquiryWhatsAppLink(
  params: { name: string; phone: string; description: string; preferredDate?: string },
  shopPhone: string = SHOP_DEFAULTS.phone
): string {
  const msg = [
    'Hello Cut & Drape, I submitted a custom design request:',
    `Name: ${params.name}`,
    `Phone: ${params.phone}`,
    params.preferredDate ? `Preferred Date: ${params.preferredDate}` : '',
    `Details: ${params.description}`,
  ]
    .filter(Boolean)
    .join('\n');
  return buildWhatsAppUrl(shopPhone, msg);
}

export function buildBillShareWhatsAppLink(params: {
  customerPhone: string;
  billNumber: string;
  subtotal: number;
  loyaltyDiscount: number;
  total: number;
}): string {
  const parts = [
    `Cut & Drape Bill ${params.billNumber}`,
    `Subtotal: ${formatRupees(params.subtotal)}`,
    params.loyaltyDiscount > 0
      ? `Loyalty Discount: -${formatRupees(params.loyaltyDiscount)}`
      : '',
    `Total: ${formatRupees(params.total)}`,
  ].filter(Boolean);
  return buildWhatsAppUrl(params.customerPhone, parts.join(' — '));
}
