import { applyProductCouponRupees, priceCheckoutLines, sumCheckoutTotals } from '../checkout.pricing';
import type { PricedLine } from '../checkout.pricing';

describe('applyProductCouponRupees', () => {
  it('applies percentage coupons', () => {
    const result = applyProductCouponRupees(1000, {
      type: 'PERCENTAGE',
      value: 10,
      isActive: true,
      startsAt: null,
      endsAt: null,
    });
    expect(result.unitPrice).toBe(900);
    expect(result.discountAmount).toBe(100);
  });

  it('ignores inactive coupons', () => {
    const result = applyProductCouponRupees(500, {
      type: 'PERCENTAGE',
      value: 50,
      isActive: false,
      startsAt: null,
      endsAt: null,
    });
    expect(result.unitPrice).toBe(500);
    expect(result.discountAmount).toBe(0);
  });
});

describe('sumCheckoutTotals', () => {
  it('keeps grandTotal equal to payable for tax-inclusive pricing', () => {
    // Original 2000, payable 1800 @ 9%+9% → tax 324 (extracted); grand 1800
    const lines: PricedLine[] = [
      {
        variantId: 'v1',
        productId: 'p1',
        productName: 'Serum',
        variantName: '30ml',
        sku: 'S-30',
        quantity: 2,
        originalUnitPrice: 1000,
        unitPrice: 900,
        lineOriginalTotal: 2000,
        linePayableTotal: 1800,
        discountAmount: 200,
        cgstPercent: 9,
        sgstPercent: 9,
        taxRatePercent: 18,
        lineCgst: 162,
        lineSgst: 162,
        lineTax: 324,
      },
    ];
    const totals = sumCheckoutTotals(lines);
    expect(totals.subtotal).toBe(2000);
    expect(totals.discountTotal).toBe(200);
    expect(totals.cgstTotal).toBe(162);
    expect(totals.sgstTotal).toBe(162);
    expect(totals.taxTotal).toBe(324);
    expect(totals.shippingTotal).toBe(0);
    expect(totals.payable).toBe(1800);
    expect(totals.grandTotal).toBe(1800);
  });
});

describe('priceCheckoutLines vendor pricing', () => {
  const variant = {
    id: 'v1',
    productId: 'p1',
    name: '30ml',
    sku: 'S-30',
    price: { toString: () => '1000' } as never,
    compareAtPrice: null,
    vendorPrice: { toString: () => '800' } as never,
    product: {
      id: 'p1',
      name: 'Serum',
      status: 'ACTIVE',
      tax: {
        cgst: { toString: () => '9' } as never,
        sgst: { toString: () => '9' } as never,
      },
      coupon: {
        coupon: {
          code: 'SAVE10',
          type: 'PERCENTAGE' as const,
          value: { toString: () => '10' } as never,
          isActive: true,
          startsAt: null,
          endsAt: null,
        },
      },
    },
  };

  it('skips coupons and taxes vendor payable unit', () => {
    const lines = priceCheckoutLines([variant], new Map([['v1', 2]]), {
      isVendor: true,
    });
    expect(lines).toHaveLength(1);
    const line = lines[0]!;
    expect(line.unitPrice).toBe(800);
    expect(line.originalUnitPrice).toBe(800);
    expect(line.linePayableTotal).toBe(1600);
    expect(line.discountAmount).toBe(0);
    // 9% + 9% on 1600
    expect(line.lineCgst).toBe(144);
    expect(line.lineSgst).toBe(144);
    expect(line.lineTax).toBe(288);

    const totals = sumCheckoutTotals(lines);
    expect(totals.discountTotal).toBe(0);
    expect(totals.payable).toBe(1600);
    expect(totals.taxTotal).toBe(288);
    expect(totals.grandTotal).toBe(1600);
  });

  it('still applies coupons for customers and extracts tax from payable', () => {
    const lines = priceCheckoutLines([variant], new Map([['v1', 1]]), {
      isVendor: false,
    });
    const line = lines[0]!;
    expect(line.unitPrice).toBe(900);
    expect(line.discountAmount).toBe(100);
    expect(line.lineCgst).toBe(81);
    expect(line.lineSgst).toBe(81);
    expect(line.lineTax).toBe(162);
  });
});
