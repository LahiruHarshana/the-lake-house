import "server-only";
import mongoose from "mongoose";
import { connectToDatabase } from "@/server/db/mongoose";
import { MediaAssetModel } from "@/server/models";

export function roomTypeCoverRef(roomTypeId: string) {
  return `room-type:${roomTypeId}:cover`;
}

export function roomTypeGalleryRef(roomTypeId: string) {
  return `room-type:${roomTypeId}:gallery`;
}

export function roomTypeVideoRef(roomTypeId: string) {
  return `room-type:${roomTypeId}:video`;
}

export function roomTypeSeoRef(roomTypeId: string) {
  return `room-type:${roomTypeId}:seo`;
}

export function galleryItemRef(itemId: string) {
  return `gallery-item:${itemId}`;
}

export function experienceCoverRef(id: string) {
  return `experience:${id}:cover`;
}

export function diningCoverRef(id: string) {
  return `dining:${id}:cover`;
}

export function cmsSectionRef(pageId: string, sectionKey: string) {
  return `page:${pageId}:section:${sectionKey}`;
}

export function blogCoverRef(id: string) {
  return `blog:${id}:cover`;
}

export function blogGalleryRef(id: string) {
  return `blog:${id}:gallery`;
}

export function blogSeoRef(id: string) {
  return `blog:${id}:seo`;
}

export function offerCoverRef(id: string) {
  return `offer:${id}:cover`;
}

export function offerGalleryRef(id: string) {
  return `offer:${id}:gallery`;
}

function collectIds(input: {
  coverImageId?: mongoose.Types.ObjectId | string | null;
  galleryImageIds?: Array<mongoose.Types.ObjectId | string>;
  videoId?: mongoose.Types.ObjectId | string | null;
  seoImageId?: mongoose.Types.ObjectId | string | null;
  mediaId?: mongoose.Types.ObjectId | string | null;
}) {
  const ids: string[] = [];
  if (input.coverImageId) ids.push(String(input.coverImageId));
  if (input.videoId) ids.push(String(input.videoId));
  if (input.seoImageId) ids.push(String(input.seoImageId));
  if (input.mediaId) ids.push(String(input.mediaId));
  for (const id of input.galleryImageIds ?? []) ids.push(String(id));
  return [...new Set(ids)];
}

export async function syncRoomTypeMediaReferences(
  roomTypeId: string,
  before: {
    coverImageId?: unknown;
    galleryImageIds?: unknown[];
    videoId?: unknown;
    seoImageId?: unknown;
  } | null,
  after: {
    coverImageId?: unknown;
    galleryImageIds?: unknown[];
    videoId?: unknown;
    seoImageId?: unknown;
  },
) {
  await connectToDatabase();
  const refsByMedia = new Map<string, Set<string>>();
  const add = (mediaId: string | null | undefined, ref: string) => {
    if (!mediaId) return;
    const key = String(mediaId);
    const set = refsByMedia.get(key) ?? new Set<string>();
    set.add(ref);
    refsByMedia.set(key, set);
  };

  if (after.coverImageId) add(String(after.coverImageId), roomTypeCoverRef(roomTypeId));
  for (const id of after.galleryImageIds ?? []) add(String(id), roomTypeGalleryRef(roomTypeId));
  if (after.videoId) add(String(after.videoId), roomTypeVideoRef(roomTypeId));
  if (after.seoImageId) add(String(after.seoImageId), roomTypeSeoRef(roomTypeId));

  const beforeIds = collectIds({
    coverImageId: before?.coverImageId as string | null,
    galleryImageIds: (before?.galleryImageIds ?? []) as string[],
    videoId: before?.videoId as string | null,
    seoImageId: before?.seoImageId as string | null,
  });
  const afterIds = collectIds({
    coverImageId: after.coverImageId as string | null,
    galleryImageIds: (after.galleryImageIds ?? []) as string[],
    videoId: after.videoId as string | null,
    seoImageId: after.seoImageId as string | null,
  });
  const removed = beforeIds.filter((id) => !afterIds.includes(id));

  const roomRefs = [
    roomTypeCoverRef(roomTypeId),
    roomTypeGalleryRef(roomTypeId),
    roomTypeVideoRef(roomTypeId),
    roomTypeSeoRef(roomTypeId),
  ];

  for (const [mediaId, refs] of refsByMedia) {
    await MediaAssetModel.updateOne(
      { _id: mediaId },
      { $addToSet: { usageReferences: { $each: [...refs] } } },
    );
  }

  for (const mediaId of removed) {
    await MediaAssetModel.updateOne({ _id: mediaId }, { $pull: { usageReferences: { $in: roomRefs } } });
  }
}

export async function setMediaReferences(mediaId: string, refs: string[]) {
  await connectToDatabase();
  await MediaAssetModel.updateOne({ _id: mediaId }, { $set: { usageReferences: [...new Set(refs)] } });
}

export async function addMediaReference(mediaId: string, ref: string) {
  await connectToDatabase();
  await MediaAssetModel.updateOne({ _id: mediaId }, { $addToSet: { usageReferences: ref } });
}

export async function removeMediaReference(mediaId: string, ref: string) {
  await connectToDatabase();
  await MediaAssetModel.updateOne({ _id: mediaId }, { $pull: { usageReferences: ref } });
}

type SectionRefLike = {
  type?: string;
  content?: Record<string, unknown>;
  key?: string;
  mediaId?: unknown;
  items?: Array<{ mediaId?: unknown }>;
};

export function collectPageSectionMediaRefs(
  pageId: string,
  sections: SectionRefLike[],
): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const section of sections) {
    const content = (section.content ?? section) as Record<string, unknown>;
    const key = String(content.key ?? section.key ?? section.type ?? "section");
    const ref = cmsSectionRef(pageId, key);
    const add = (id: unknown) => {
      if (typeof id !== "string" && !(id instanceof mongoose.Types.ObjectId)) return;
      const str = String(id).trim();
      if (!str || !mongoose.Types.ObjectId.isValid(str)) return;
      const set = map.get(str) ?? new Set<string>();
      set.add(ref);
      map.set(str, set);
    };
    add(content.mediaId);
    const items = Array.isArray(content.items) ? content.items : [];
    for (const item of items) {
      if (item && typeof item === "object") {
        add((item as { mediaId?: unknown }).mediaId);
      }
    }
  }
  return map;
}

export async function syncPageMediaReferences(
  pageId: string,
  draftSections: SectionRefLike[],
  publishedSections: SectionRefLike[],
) {
  await connectToDatabase();
  const nextRefs = new Map<string, Set<string>>();
  for (const [mediaId, refs] of collectPageSectionMediaRefs(pageId, [
    ...draftSections,
    ...publishedSections,
  ])) {
    const existing = nextRefs.get(mediaId) ?? new Set<string>();
    for (const ref of refs) existing.add(ref);
    nextRefs.set(mediaId, existing);
  }

  const pagePrefix = `page:${pageId}:section:`;
  await MediaAssetModel.updateMany(
    { usageReferences: { $regex: `^${pagePrefix}` } },
    { $pull: { usageReferences: { $regex: `^${pagePrefix}` } } },
  );

  for (const [mediaId, refs] of nextRefs) {
    await MediaAssetModel.updateOne(
      { _id: mediaId },
      { $addToSet: { usageReferences: { $each: [...refs] } } },
    );
  }
}

export async function syncEntityMediaReferences(
  beforeIds: Array<unknown>,
  afterIds: Array<{ mediaId: unknown; ref: string }>,
  refPrefixToPull: string,
) {
  await connectToDatabase();
  const refsByMedia = new Map<string, Set<string>>();
  const afterSet = new Set<string>();
  for (const entry of afterIds) {
    if (!entry.mediaId) continue;
    const id = String(entry.mediaId).trim();
    if (!mongoose.Types.ObjectId.isValid(id)) continue;
    afterSet.add(id);
    const set = refsByMedia.get(id) ?? new Set<string>();
    set.add(entry.ref);
    refsByMedia.set(id, set);
  }
  for (const [mediaId, refs] of refsByMedia) {
    await MediaAssetModel.updateOne(
      { _id: mediaId },
      { $addToSet: { usageReferences: { $each: [...refs] } } },
    );
  }
  const removed = beforeIds
    .map((id) => (id ? String(id).trim() : ""))
    .filter((id) => id && mongoose.Types.ObjectId.isValid(id) && !afterSet.has(id));
  if (removed.length > 0) {
    await MediaAssetModel.updateMany(
      { _id: { $in: removed } },
      { $pull: { usageReferences: { $regex: `^${refPrefixToPull}` } } },
    );
  }
}

export async function assertMediaDeletable(mediaId: string) {
  await connectToDatabase();
  const asset = await MediaAssetModel.findById(mediaId).lean();
  if (!asset) return null;
  if (asset.usageReferences.length > 0) {
    throw new Error("This asset is still referenced by published or draft content.");
  }
  return asset;
}

export async function getMediaUsageSummary(mediaId: string) {
  await connectToDatabase();
  const asset = await MediaAssetModel.findById(mediaId).lean();
  if (!asset) return null;
  return {
    id: String(asset._id),
    usageCount: asset.usageReferences.length,
    usageReferences: asset.usageReferences,
  };
}

export async function reconcileMediaReferences() {
  await connectToDatabase();
  const {
    RoomTypeModel,
    GalleryItemModel,
    ExperienceModel,
    DiningModel,
    PageModel,
    BlogPostModel,
    OfferModel,
  } = await import("@/server/models");
  const expected = new Map<string, Set<string>>();

  const roomTypes = await RoomTypeModel.find({}).lean();
  for (const room of roomTypes) {
    const id = String(room._id);
    if (room.coverImageId) {
      const key = String(room.coverImageId);
      expected.set(key, (expected.get(key) ?? new Set()).add(roomTypeCoverRef(id)));
    }
    for (const mediaId of room.galleryImageIds ?? []) {
      const key = String(mediaId);
      expected.set(key, (expected.get(key) ?? new Set()).add(roomTypeGalleryRef(id)));
    }
    if (room.videoId) {
      const key = String(room.videoId);
      expected.set(key, (expected.get(key) ?? new Set()).add(roomTypeVideoRef(id)));
    }
    if (room.seoImageId) {
      const key = String(room.seoImageId);
      expected.set(key, (expected.get(key) ?? new Set()).add(roomTypeSeoRef(id)));
    }
  }

  const galleryItems = await GalleryItemModel.find({}).lean();
  for (const item of galleryItems) {
    const key = String(item.mediaId);
    expected.set(key, (expected.get(key) ?? new Set()).add(galleryItemRef(String(item._id))));
  }

  const experiences = await ExperienceModel.find({}).lean();
  for (const row of experiences) {
    const cover = row.coverImageId ?? row.mediaId;
    if (cover) {
      const key = String(cover);
      expected.set(key, (expected.get(key) ?? new Set()).add(experienceCoverRef(String(row._id))));
    }
  }

  const diningRows = await DiningModel.find({}).lean();
  for (const row of diningRows) {
    if (row.coverImageId) {
      const key = String(row.coverImageId);
      expected.set(key, (expected.get(key) ?? new Set()).add(diningCoverRef(String(row._id))));
    }
  }

  const pages = await PageModel.find({}).lean();
  for (const page of pages) {
    const pageId = String(page._id);
    const allSections = [
      ...((page.draftSections ?? []) as SectionRefLike[]),
      ...((page.publishedSections ?? []) as SectionRefLike[]),
      ...((page.sections ?? []) as SectionRefLike[]),
    ];
    for (const [mediaId, refs] of collectPageSectionMediaRefs(pageId, allSections)) {
      const existing = expected.get(mediaId) ?? new Set<string>();
      for (const ref of refs) existing.add(ref);
      expected.set(mediaId, existing);
    }
  }

  const blogPosts = await BlogPostModel.find({}).lean();
  for (const post of blogPosts) {
    const id = String(post._id);
    if (post.coverImageId) {
      const key = String(post.coverImageId);
      expected.set(key, (expected.get(key) ?? new Set()).add(blogCoverRef(id)));
    }
    if (post.seoImageId) {
      const key = String(post.seoImageId);
      expected.set(key, (expected.get(key) ?? new Set()).add(blogSeoRef(id)));
    }
    for (const mediaId of post.galleryImageIds ?? []) {
      const key = String(mediaId);
      expected.set(key, (expected.get(key) ?? new Set()).add(blogGalleryRef(id)));
    }
  }

  const offers = await OfferModel.find({}).lean();
  for (const offer of offers) {
    const id = String(offer._id);
    if (offer.coverImageId) {
      const key = String(offer.coverImageId);
      expected.set(key, (expected.get(key) ?? new Set()).add(offerCoverRef(id)));
    }
    for (const mediaId of offer.galleryImageIds ?? []) {
      const key = String(mediaId);
      expected.set(key, (expected.get(key) ?? new Set()).add(offerGalleryRef(id)));
    }
  }

  let updated = 0;
  for (const [mediaId, refs] of expected) {
    const result = await MediaAssetModel.updateOne(
      { _id: mediaId },
      { $set: { usageReferences: [...refs] } },
    );
    if (result.modifiedCount) updated += 1;
  }

  return { indexedAssets: expected.size, documentsUpdated: updated };
}