import { recordedPaymentMethods } from "@/server/models/enums";

export type RecordedPaymentMethod = (typeof recordedPaymentMethods)[number];

export const RECORDED_PAYMENT_METHOD_OPTIONS: ReadonlyArray<{
  value: RecordedPaymentMethod;
  label: string;
}> = [
  { value: "CASH", label: "Cash" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "CARD_AT_PROPERTY", label: "Card at property" },
  { value: "ONLINE_TRANSFER", label: "Online transfer" },
  { value: "OTHER", label: "Other" },
];

export function formatRecordedPaymentMethod(method: string): string {
  return (
    RECORDED_PAYMENT_METHOD_OPTIONS.find((option) => option.value === method)?.label ?? method
  );
}
