import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  connectToDatabaseMock,
  countDocumentsMock,
  findMock,
  findOneMock,
  createMock,
} = vi.hoisted(() => ({
  connectToDatabaseMock: vi.fn(),
  countDocumentsMock: vi.fn(),
  findMock: vi.fn(),
  findOneMock: vi.fn(),
  createMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("@/server/db/mongoose", () => ({
  connectToDatabase: connectToDatabaseMock,
}));
vi.mock("@/server/models", () => ({
  PageModel: {
    countDocuments: countDocumentsMock,
    find: findMock,
    findOne: findOneMock,
    create: createMock,
  },
}));
vi.mock("@/server/services/public-content-service", () => ({
  PUBLIC_CONTENT_TAG: "public-content",
}));
vi.mock("@/server/services/media-reference-service", () => ({
  syncPageMediaReferences: vi.fn(),
}));

import { buildDefaultCmsPageDefinitions } from "@/config/cms-default-pages";
import { listPages } from "@/server/services/page-cms-service";

describe("CMS default pages auto-seeding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("includes Home and static public pages in default definitions", () => {
    const definitions = buildDefaultCmsPageDefinitions();
    const slugs = definitions.map((d) => d.slug);
    expect(slugs).toContain("home");
    expect(slugs).toContain("about");
    expect(slugs).toContain("dining-intro");
    expect(slugs).toContain("experiences-intro");
  });

  it("auto-seeds default CMS pages in listPages when PageModel is empty", async () => {
    countDocumentsMock.mockResolvedValueOnce(0);
    findOneMock.mockResolvedValue(null);
    createMock.mockImplementation(async (doc: Record<string, unknown>) => ({
      toObject: () => ({
        _id: `id-${String(doc.slug)}`,
        ...doc,
        publicationStatus: "DRAFT",
        sections: doc.sections ?? [],
        draftSections: doc.draftSections ?? [],
        publishedSections: [],
      }),
    }));
    findMock.mockReturnValueOnce({
      sort: () => ({
        lean: async () => [
          { _id: "id-home", title: "Home", slug: "home", publicationStatus: "DRAFT", revision: 1 },
        ],
      }),
    });

    const pages = await listPages();
    expect(createMock).toHaveBeenCalledTimes(buildDefaultCmsPageDefinitions().length);
    const firstCallDoc = createMock.mock.calls[0]?.[0] as {
      draftSections: Array<{ type: string; content?: { key?: string } }>;
    };
    expect(firstCallDoc.draftSections[0]?.content?.key).toBe("hero");
    expect(pages.map((p) => p.slug)).toContain("home");
  });
});
