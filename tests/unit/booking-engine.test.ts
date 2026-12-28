import { describe, expect, it } from "vitest";
import { assertBookingTransition, canTransitionBookingStatus } from "@/lib/booking-state-machine";
import { eachStayNight, nightsBetween } from "@/lib/stay-dates";

describe("booking state machine", () => {
  it("allows manual confirmation from pending", () => {
    expect(canTransitionBookingStatus("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransitionBookingStatus("PENDING", "DECLINED")).toBe(true);
    expect(() => assertBookingTransition("PENDING", "CHECKED_IN")).toThrow();
  });

  it("blocks arbitrary transitions from terminal states", () => {
    expect(canTransitionBookingStatus("DECLINED", "CONFIRMED")).toBe(false);
    expect(canTransitionBookingStatus("CHECKED_OUT", "CONFIRMED")).toBe(false);
  });
});

describe("stay overlap boundary", () => {
  it("allows same-day turnover between checkout and arrival", () => {
    const departureNights = eachStayNight("2026-12-20", "2026-12-22");
    const arrivalNights = eachStayNight("2026-12-22", "2026-12-24");
    expect(departureNights.at(-1)).toBe("2026-12-21");
    expect(arrivalNights[0]).toBe("2026-12-22");
    expect(nightsBetween("2026-12-20", "2026-12-22")).toBe(2);
  });
});