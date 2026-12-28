import { describe, expect, it } from "vitest";
import {
  cloneMarketing,
  computeHasUnpublishedChanges,
  legacyMarketingFromDoc,
  marketingFromInput,
  migrateLegacyRoomDocument,
  publishedMarketingFromDoc,
} from "@/server/services/room-type-content";

describe("room draft and published isolation", () => {
  it("migrates legacy flat documents into draft and published snapshots", () => {
    const { draft, published } = migrateLegacyRoomDocument({
      slug: "lake-suite",
      publicationStatus: "PUBLISHED",
      name: "Lake Suite",
      shortDescription: "Quiet lake views.",
      description: "Full description.",
      galleryImageIds: ["507f1f77bcf86cd799439011"],
    });
    expect(draft.name).toBe("Lake Suite");
    expect(published?.name).toBe("Lake Suite");
    expect(draft.galleryItems[0]?.mediaId).toBe("507f1f77bcf86cd799439011");
  });

  it("keeps public view on published snapshot when draft changes", () => {
    const doc = {
      slug: "lake-suite",
      publicationStatus: "PUBLISHED",
      draft: marketingFromInput({ name: "Lake Suite (draft edit)", shortDescription: "Draft only." }),
      published: marketingFromInput({ name: "Lake Suite", shortDescription: "Public summary." }),
      hasUnpublishedChanges: true,
    };
    const published = publishedMarketingFromDoc(doc);
    expect(published?.name).toBe("Lake Suite");
    expect(published?.shortDescription).toBe("Public summary.");
    expect(legacyMarketingFromDoc(doc).name).toBe("Lake Suite (draft edit)");
    expect(computeHasUnpublishedChanges(legacyMarketingFromDoc(doc), published!)).toBe(true);
  });

  it("does not expose unpublished room types publicly", () => {
    const marketing = publishedMarketingFromDoc({
      slug: "hidden",
      publicationStatus: "DRAFT",
      name: "Hidden",
      shortDescription: "",
    });
    expect(marketing).toBeNull();
  });

  it("publishes by cloning draft into published snapshot", () => {
    const draft = marketingFromInput({ name: "Garden Room", shortDescription: "Calm courtyard." });
    const published = cloneMarketing(draft);
    expect(published.name).toBe("Garden Room");
    draft.name = "Changed";
    expect(published.name).toBe("Garden Room");
  });
});