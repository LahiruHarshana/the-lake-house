import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  connectToDatabaseMock,
  roomTypeCountMock,
  roomTypeFindMock,
  amenityFindMock,
} = vi.hoisted(() => ({
  connectToDatabaseMock: vi.fn(),
  roomTypeCountMock: vi.fn(),
  roomTypeFindMock: vi.fn(),
  amenityFindMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/config/env", () => ({
  isDatabaseConfigured: () => true,
}));
vi.mock("@/server/db/mongoose", () => ({
  connectToDatabase: connectToDatabaseMock,
}));
vi.mock("@/server/models", () => ({
  ReviewModel: {},
  RoomTypeModel: {
    countDocuments: roomTypeCountMock,
    find: roomTypeFindMock,
  },
}));
vi.mock("@/server/models/hospitality", () => ({
  AmenityModel: {
    find: amenityFindMock,
  },
}));
vi.mock("@/server/services/public-room-media", () => ({
  getMoodFallbackPhoto: () => null,
  resolvePublishedRoomMedia: async () => ({
    cover: null,
    gallery: [],
    moodFallback: null,
  }),
}));

import { listPublicRooms } from "@/server/services/content-service";

describe("published room amenities resolution", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves selected amenityIds into facilities on published rooms", async () => {
    const amenityId = "507f1f77bcf86cd799439055";
    roomTypeCountMock.mockResolvedValueOnce(1);
    roomTypeFindMock.mockReturnValueOnce({
      sort: () => ({
        lean: async () => [
          {
            _id: "507f1f77bcf86cd799439011",
            slug: "test-room-01",
            publicationStatus: "PUBLISHED",
            published: {
              name: "Test Room 01",
              shortDescription: "Summary",
              description: "Full description",
              bedConfigurations: ["King"],
              bathroom: "1 bathroom",
              viewType: "Lake",
              features: ["Ceiling fan"],
              amenityIds: [amenityId],
              galleryItems: [],
              galleryImageIds: [],
            },
          },
        ],
      }),
    });
    amenityFindMock.mockReturnValueOnce({
      select: () => ({
        lean: async () => [{ _id: amenityId, name: "QA TEST Wi-Fi" }],
      }),
    });

    const { rooms, origin } = await listPublicRooms();
    expect(origin).toBe("database");
    expect(rooms).toHaveLength(1);
    expect(rooms[0]?.facilities).toContain("QA TEST Wi-Fi");
    expect(rooms[0]?.facilities).toContain("Ceiling fan");
  });
});
