import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { z } from "zod";
import { PaymentRecordsPanel } from "@/components/admin/payment-records-panel";
import { recordedPaymentMethods } from "@/server/models/enums";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("PaymentRecordsPanel payment method select", () => {
  it("renders a selectable dropdown of accepted payment methods instead of a free-text input", () => {
    const html = renderToStaticMarkup(createElement(PaymentRecordsPanel, { initial: [] }));

    expect(html).toContain('<select aria-label="Payment method"');
    expect(html).toContain('<option value="CASH" selected="">Cash</option>');
    expect(html).toContain('<option value="BANK_TRANSFER">Bank transfer</option>');
    expect(html).not.toContain('placeholder="Method"');
  });

  it("restricts accepted payment methods to the enum", () => {
    const schema = z.enum(recordedPaymentMethods);
    expect(schema.safeParse("CASH").success).toBe(true);
    expect(schema.safeParse("BANK_TRANSFER").success).toBe(true);
    expect(schema.safeParse("BITCOIN").success).toBe(false);
  });
});
