import type { bookingStatuses } from "@/server/models/enums";

export type BookingStatus = (typeof bookingStatuses)[number];

const ALLOWED: Record<BookingStatus, readonly BookingStatus[]> = {
  PENDING: ["CONFIRMED", "DECLINED", "CANCELLED", "EXPIRED"],
  CONFIRMED: ["CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CHECKED_IN: ["CHECKED_OUT"],
  CHECKED_OUT: [],
  DECLINED: [],
  CANCELLED: [],
  EXPIRED: [],
  NO_SHOW: [],
};

export function canTransitionBookingStatus(from: BookingStatus, to: BookingStatus) {
  if (from === to) return true;
  return ALLOWED[from]?.includes(to) ?? false;
}

export function assertBookingTransition(from: BookingStatus, to: BookingStatus) {
  if (!canTransitionBookingStatus(from, to)) {
    throw new Error(`Booking cannot move from ${from} to ${to}.`);
  }
}