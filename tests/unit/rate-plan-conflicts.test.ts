import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  connectToDatabaseMock,
  roomTypeFindByIdMock,
  ratePlanFindMock,
  ratePlanFindByIdMock,
  ratePlanCreateMock,
} = vi.hoisted(() => ({
  connectToDatabaseMock: vi.fn(),
  roomTypeFindByIdMock: vi.fn(),
  ratePlanFindMock: vi.fn(),
  ratePlanFindByIdMock: vi.fn(),
  ratePlanCreateMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/server/db/mongoose", () => ({
  connectToDatabase: connectToDatabaseMock,
}));
vi.mock("@/server/models/hospitality", () => ({
  RateOverrideModel: {},
  RatePlanModel: {
    find: ratePlanFindMock,
    findById: ratePlanFindByIdMock,
    create: ratePlanCreateMock,
  },
  RoomTypeModel: {
    findById: roomTypeFindByIdMock,
  },
  SeasonalRateModel: {},
}));
vi.mock("@/server/services/pricing-service", () => ({
  buildQuotation: vi.fn(),
}));

import {
  createRatePlan,
  RatePlanConflictError,
  updateRatePlan,
} from "@/server/services/rate-admin-service";

function mockExistingPlans(plans: Array<{ _id: string; name: string; active: boolean; currency: string }>) {
  ratePlanFindMock.mockReturnValueOnce({
    select: () => ({
      lean: async () => plans,
    }),
  });
}

describe("rate plan duplicate and active conflict guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    roomTypeFindByIdMock.mockResolvedValue({ _id: "rt1" });
  });

  it("blocks creating a duplicate rate plan with the same name for the same room type", async () => {
    mockExistingPlans([{ _id: "p1", name: "test room 3", active: true, currency: "LKR" }]);

    await expect(
      createRatePlan({
        name: " Test Room 3 ",
        roomTypeId: "rt1",
        currency: "LKR",
        nightlyAmountMinor: 500,
        active: false,
      }),
    ).rejects.toBeInstanceOf(RatePlanConflictError);
    expect(ratePlanCreateMock).not.toHaveBeenCalled();
  });

  it("blocks creating a second active rate plan for the same room type and currency", async () => {
    mockExistingPlans([{ _id: "p1", name: "Standard Rate", active: true, currency: "LKR" }]);

    await expect(
      createRatePlan({
        name: "Promotional Rate",
        roomTypeId: "rt1",
        currency: "LKR",
        nightlyAmountMinor: 500,
        active: true,
      }),
    ).rejects.toThrow('This room type already has an active rate plan ("Standard Rate").');
    expect(ratePlanCreateMock).not.toHaveBeenCalled();
  });

  it("allows creating an inactive rate plan with a distinct name when an active plan exists", async () => {
    mockExistingPlans([{ _id: "p1", name: "Standard Rate", active: true, currency: "LKR" }]);
    ratePlanCreateMock.mockResolvedValueOnce({
      toObject: () => ({ _id: "p2", name: "Seasonal Backup", active: false }),
    });

    const created = await createRatePlan({
      name: "Seasonal Backup",
      roomTypeId: "rt1",
      currency: "LKR",
      nightlyAmountMinor: 400000,
      active: false,
    });

    expect(created.id).toBe("p2");
    expect(ratePlanCreateMock).toHaveBeenCalled();
  });

  it("blocks activating an inactive rate plan when another plan is already active for that room type", async () => {
    ratePlanFindByIdMock.mockResolvedValueOnce({
      _id: "p2",
      name: "Seasonal Backup",
      roomTypeId: "rt1",
      currency: "LKR",
      active: false,
      archivedAt: null,
      save: vi.fn(),
    });
    mockExistingPlans([
      { _id: "p1", name: "Standard Rate", active: true, currency: "LKR" },
      { _id: "p2", name: "Seasonal Backup", active: false, currency: "LKR" },
    ]);

    await expect(updateRatePlan("p2", { active: true })).rejects.toBeInstanceOf(
      RatePlanConflictError,
    );
  });
});
