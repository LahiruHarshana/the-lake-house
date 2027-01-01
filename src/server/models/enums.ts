export const operationalStatuses = ["ACTIVE", "MAINTENANCE", "OUT_OF_SERVICE", "INACTIVE"] as const;
export const housekeepingStatuses = ["CLEAN", "DIRTY", "INSPECTING"] as const;
export const publicationStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export const bookingStatuses = [
  "PENDING",
  "CONFIRMED",
  "CHECKED_IN",
  "CHECKED_OUT",
  "DECLINED",
  "CANCELLED",
  "EXPIRED",
  "NO_SHOW",
] as const;
export const bookingConfirmationModes = ["MANUAL", "AUTOMATIC"] as const;
export const bookingPaymentMethods = ["PAY_AT_PROPERTY"] as const;
export const recordedPaymentMethods = [
  "CASH",
  "BANK_TRANSFER",
  "CARD_AT_PROPERTY",
  "ONLINE_TRANSFER",
  "OTHER",
] as const;
export const bookingRoomAllocationStatuses = ["REQUESTED", "ASSIGNED", "RELEASED"] as const;
export const paymentStatuses = [
  "UNPAID",
  "PARTIALLY_PAID",
  "PAID",
  "PARTIALLY_REFUNDED",
  "REFUNDED",
  "FAILED",
] as const;
export const bookingSources = ["ONLINE_REQUEST", "ADMIN", "PHONE", "WHATSAPP", "EXTERNAL"] as const;
export const bookingModes = ["REQUEST", "INSTANT", "DISABLED"] as const;
export const commercialModes = ["ENTIRE_VILLA", "INDIVIDUAL_ROOMS", "BOTH"] as const;
export const amenityScopes = ["ROOM", "PROPERTY", "BOTH"] as const;
export const enquiryStatuses = ["NEW", "IN_PROGRESS", "RESPONDED", "CLOSED", "SPAM", "READ", "ARCHIVED"] as const;
export const emailDeliveryStates = ["PENDING", "SENDING", "SENT", "FAILED"] as const;
export const mediaUploadStatuses = ["PENDING", "VERIFIED", "FAILED"] as const;
export const experienceProviderTypes = ["PROPERTY_OPERATED", "NEARBY_ATTRACTION", "EXTERNAL_PROVIDER"] as const;
export const navigationPlacements = ["HEADER", "FOOTER", "BOTH"] as const;
