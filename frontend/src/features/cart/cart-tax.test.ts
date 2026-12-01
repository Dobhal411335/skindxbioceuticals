import {
  cartLineTaxInPaise,
  selectCartCgstTotal,
  selectCartSgstTotal,
  selectCartTaxTotal,
} from "@/features/cart/cart-tax";
import type { CartItem } from "@/types/cart";

const baseItem: CartItem = {
  id: "p:v",
  productId: "11111111-1111-4111-8111-111111111111",
  variantId: "22222222-2222-4222-8222-222222222222",
  slug: "serum",
  name: "Serum",
  image: "",
  alt: "Serum",
  quantity: 3,
  unitPriceInPaise: 5000,
  originalUnitPriceInPaise: 15000,
  cgstPercent: 9,
  sgstPercent: 9,
};

describe("cart-tax", () => {
  it("extracts CGST/SGST from payable line total", () => {
    // Payable line = 5000 * 3 = 15000 paise; 9% = 1350 each
    expect(cartLineTaxInPaise(baseItem)).toEqual({
      cgstInPaise: 1350,
      sgstInPaise: 1350,
      taxInPaise: 2700,
    });
  });

  it("sums cart tax totals", () => {
    expect(selectCartCgstTotal([baseItem])).toBe(1350);
    expect(selectCartSgstTotal([baseItem])).toBe(1350);
    expect(selectCartTaxTotal([baseItem])).toBe(2700);
  });
});
