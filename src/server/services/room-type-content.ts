import type { RoomTypeInput } from "@/features/rooms/schema";
import { formatMinorUnits, SUPPORTED_CURRENCIES, type SupportedCurrency } from "@/lib/money";

export type RoomGalleryItem = {
  id?: string;
  mediaId: string;
  caption: string;
  alt: string;
  sortOrder: number;
};

export type RoomMarketingContent = {
  name: string;
  shortDescription: string;
  description: string;
  maxGuests: number | null;
  maxAdults: number | null;
  maxChildren: number | null;
  bedroomCount: number | null;
  bedConfigurations: string[];
  bathroom: string;
  bathroomCount: number | null;
  size: string;
  sizeUnit: string;
  viewType: string;
  features: string[];
  amenityIds: string[];
  coverImageId: string | null;
  galleryImageIds: string[];
  galleryItems: RoomGalleryItem[];
  videoId: string | null;
  baseRate: { amountMinor: number; currency: string } | null;
  priceVisible: boolean;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  seoImageId: string | null;
  sortOrder: number;
};

export type RoomTypeDocumentLike = {
  slug: string;
  publicationStatus: string;
  revision?: number;
  publishedAt?: Date | null;
  hasUnpublishedChanges?: boolean;
  draft?: Partial<RoomMarketingContent> | null;
  published?: Partial<RoomMarketingContent> | null;
} & Partial<RoomMarketingContent>;

const emptyMarketing = (): RoomMarketingContent => ({
  name: "",
  shortDescription: "",
  description: "",
  maxGuests: null,
  maxAdults: null,
  maxChildren: null,
  bedroomCount: null,
  bedConfigurations: [],
  bathroom: "",
  bathroomCount: null,
  size: "",
  sizeUnit: "",
  viewType: "",
  features: [],
  amenityIds: [],
  coverImageId: null,
  galleryImageIds: [],
  galleryItems: [],
  videoId: null,
  baseRate: null,
  priceVisible: false,
  featured: false,
  seoTitle: "",
  seoDescription: "",
  seoImageId: null,
  sortOrder: 0,
});

function mediaIdString(value: unknown): string {
  return value ? String(value) : "";
}

function optionalMediaId(value: unknown): string | null {
  const id = mediaIdString(value);
  return id || null;
}

function galleryItemId(item: RoomGalleryItem & { _id?: unknown }): string | undefined {
  if (item.id) return String(item.id);
  if (item._id) return String(item._id);
  return undefined;
}

function normalizeGalleryItems(
  galleryItems: Array<RoomGalleryItem & { _id?: unknown }> | undefined,
  galleryImageIds: string[] | undefined,
): RoomGalleryItem[] {
  if (galleryItems?.length) {
    return [...galleryItems]
      .map((item, index) => {
        const id = galleryItemId(item);
        return {
          ...(id ? { id } : {}),
          mediaId: mediaIdString(item.mediaId),
          caption: item.caption ?? "",
          alt: item.alt ?? "",
          sortOrder: item.sortOrder ?? index,
        };
      })
      .filter((item) => item.mediaId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return (galleryImageIds ?? []).map((mediaId, index) => ({
    mediaId: mediaIdString(mediaId),
    caption: "",
    alt: "",
    sortOrder: index,
  })).filter((item) => item.mediaId);
}

export function galleryItemsToImageIds(items: RoomGalleryItem[]): string[] {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder).map((item) => item.mediaId);
}

export function legacyMarketingFromDoc(doc: RoomTypeDocumentLike): RoomMarketingContent {
  const base = emptyMarketing();
  const source = doc.draft?.name ? doc.draft : doc;
  const galleryImageIds = (source.galleryImageIds ?? doc.galleryImageIds ?? []).map(String);
  const galleryItems = normalizeGalleryItems(
    (source.galleryItems as RoomGalleryItem[] | undefined) ?? (doc.galleryItems as RoomGalleryItem[] | undefined),
    galleryImageIds,
  );
  return {
    ...base,
    name: source.name ?? doc.name ?? "",
    shortDescription: source.shortDescription ?? doc.shortDescription ?? "",
    description: source.description ?? doc.description ?? "",
    maxGuests: source.maxGuests ?? doc.maxGuests ?? null,
    maxAdults: source.maxAdults ?? doc.maxAdults ?? null,
    maxChildren: source.maxChildren ?? doc.maxChildren ?? null,
    bedroomCount: source.bedroomCount ?? doc.bedroomCount ?? null,
    bedConfigurations: source.bedConfigurations ?? doc.bedConfigurations ?? [],
    bathroom: source.bathroom ?? doc.bathroom ?? "",
    bathroomCount: source.bathroomCount ?? doc.bathroomCount ?? null,
    size: source.size ?? doc.size ?? "",
    sizeUnit: source.sizeUnit ?? doc.sizeUnit ?? "",
    viewType: source.viewType ?? doc.viewType ?? "",
    features: source.features ?? doc.features ?? [],
    amenityIds: (source.amenityIds ?? doc.amenityIds ?? []).map(String),
    coverImageId: optionalMediaId(source.coverImageId) ?? optionalMediaId(doc.coverImageId),
    galleryImageIds: galleryItemsToImageIds(galleryItems),
    galleryItems,
    videoId: source.videoId ? String(source.videoId) : doc.videoId ? String(doc.videoId) : null,
    baseRate: source.baseRate ?? doc.baseRate ?? null,
    priceVisible: Boolean(source.priceVisible ?? doc.priceVisible),
    featured: Boolean(source.featured ?? doc.featured),
    seoTitle: source.seoTitle ?? doc.seoTitle ?? "",
    seoDescription: source.seoDescription ?? doc.seoDescription ?? "",
    seoImageId: source.seoImageId ? String(source.seoImageId) : doc.seoImageId ? String(doc.seoImageId) : null,
    sortOrder: source.sortOrder ?? doc.sortOrder ?? 0,
  };
}

function marketingFromSnapshot(snapshot: Partial<RoomMarketingContent>): RoomMarketingContent {
  const galleryItems = normalizeGalleryItems(snapshot.galleryItems, snapshot.galleryImageIds);
  return {
    ...emptyMarketing(),
    name: snapshot.name ?? "",
    shortDescription: snapshot.shortDescription ?? "",
    description: snapshot.description ?? "",
    maxGuests: snapshot.maxGuests ?? null,
    maxAdults: snapshot.maxAdults ?? null,
    maxChildren: snapshot.maxChildren ?? null,
    bedroomCount: snapshot.bedroomCount ?? null,
    bedConfigurations: snapshot.bedConfigurations ?? [],
    bathroom: snapshot.bathroom ?? "",
    bathroomCount: snapshot.bathroomCount ?? null,
    size: snapshot.size ?? "",
    sizeUnit: snapshot.sizeUnit ?? "",
    viewType: snapshot.viewType ?? "",
    features: snapshot.features ?? [],
    amenityIds: (snapshot.amenityIds ?? []).map(String),
    coverImageId: optionalMediaId(snapshot.coverImageId),
    galleryItems,
    galleryImageIds: galleryItemsToImageIds(galleryItems),
    videoId: optionalMediaId(snapshot.videoId),
    baseRate: snapshot.baseRate ?? null,
    priceVisible: Boolean(snapshot.priceVisible),
    featured: Boolean(snapshot.featured),
    seoTitle: snapshot.seoTitle ?? "",
    seoDescription: snapshot.seoDescription ?? "",
    seoImageId: optionalMediaId(snapshot.seoImageId),
    sortOrder: snapshot.sortOrder ?? 0,
  };
}

export function publishedMarketingFromDoc(doc: RoomTypeDocumentLike): RoomMarketingContent | null {
  if (doc.publicationStatus !== "PUBLISHED") return null;
  if (doc.published?.name) {
    return marketingFromSnapshot(doc.published);
  }
  return legacyMarketingFromDoc(doc);
}

export function marketingFromInput(input: RoomTypeInput, current?: RoomMarketingContent): RoomMarketingContent {
  const base = current ?? emptyMarketing();
  const rawItems = input.galleryItems as RoomGalleryItem[] | undefined;
  const galleryItems = rawItems
    ? normalizeGalleryItems(rawItems.length ? rawItems : undefined, [])
    : input.galleryImageIds
      ? normalizeGalleryItems(undefined, input.galleryImageIds)
      : base.galleryItems;
  const sortedItems = [...galleryItems].sort((a, b) => a.sortOrder - b.sortOrder);
  return {
    ...base,
    name: input.name ?? base.name,
    shortDescription: input.shortDescription ?? base.shortDescription,
    description: input.description ?? base.description,
    maxGuests: input.maxGuests !== undefined ? input.maxGuests : base.maxGuests,
    maxAdults: input.maxAdults !== undefined ? input.maxAdults : base.maxAdults,
    maxChildren: input.maxChildren !== undefined ? input.maxChildren : base.maxChildren,
    bedroomCount: input.bedroomCount !== undefined ? input.bedroomCount : base.bedroomCount,
    bedConfigurations: input.bedConfigurations ?? base.bedConfigurations,
    bathroom: input.bathroom ?? base.bathroom,
    bathroomCount: input.bathroomCount !== undefined ? input.bathroomCount : base.bathroomCount,
    size: input.size ?? base.size,
    sizeUnit: input.sizeUnit ?? base.sizeUnit,
    viewType: input.viewType ?? base.viewType,
    features: input.features ?? base.features,
    amenityIds: input.amenityIds ?? base.amenityIds,
    coverImageId: input.coverImageId !== undefined ? input.coverImageId : base.coverImageId,
    galleryItems: sortedItems,
    galleryImageIds: galleryItemsToImageIds(sortedItems),
    videoId: input.videoId !== undefined ? input.videoId : base.videoId,
    baseRate: input.baseRate !== undefined ? (input.baseRate as RoomMarketingContent["baseRate"]) : base.baseRate,
    priceVisible: input.priceVisible ?? base.priceVisible,
    featured: input.featured ?? base.featured,
    seoTitle: input.seoTitle ?? base.seoTitle,
    seoDescription: input.seoDescription ?? base.seoDescription,
    seoImageId: input.seoImageId !== undefined ? input.seoImageId : base.seoImageId,
    sortOrder: input.sortOrder ?? base.sortOrder,
  };
}

export function cloneMarketing(content: RoomMarketingContent): RoomMarketingContent {
  return JSON.parse(JSON.stringify(content)) as RoomMarketingContent;
}

export function computeHasUnpublishedChanges(draft: RoomMarketingContent, published: RoomMarketingContent | null): boolean {
  if (!published) return false;
  return JSON.stringify(draft) !== JSON.stringify(published);
}

export function migrateLegacyRoomDocument(doc: RoomTypeDocumentLike): { draft: RoomMarketingContent; published: RoomMarketingContent | null } {
  const draft = legacyMarketingFromDoc(doc);
  let published: RoomMarketingContent | null = null;
  if (doc.published?.name) {
    published = marketingFromSnapshot(doc.published);
  } else if (doc.publicationStatus === "PUBLISHED" && doc.name) {
    published = cloneMarketing(draft);
  }
  return { draft, published };
}

export function serializePublishedRoomMarketing(slug: string, marketing: RoomMarketingContent) {
  const bedConfiguration = marketing.bedConfigurations.filter(Boolean).join(", ") || "Not published";
  const bathroom =
    marketing.bathroom.trim() ||
    (marketing.bathroomCount != null && marketing.bathroomCount > 0
      ? `${marketing.bathroomCount} ${marketing.bathroomCount === 1 ? "bathroom" : "bathrooms"}`
      : "Not published");
  const currency = SUPPORTED_CURRENCIES.includes(marketing.baseRate?.currency as SupportedCurrency)
    ? (marketing.baseRate!.currency as SupportedCurrency)
    : "LKR";
  const rateLabel =
    marketing.priceVisible &&
    marketing.baseRate &&
    typeof marketing.baseRate.amountMinor === "number" &&
    Number.isInteger(marketing.baseRate.amountMinor) &&
    marketing.baseRate.amountMinor > 0
      ? `${formatMinorUnits(marketing.baseRate.amountMinor, currency)} / night`
      : null;

  return {
    slug,
    name: marketing.name,
    summary: marketing.shortDescription,
    description: marketing.description,
    bedConfiguration,
    bathroom,
    rateLabel,
    viewType: marketing.viewType,
    facilities: marketing.features?.length ? marketing.features : [],
    amenityIds: marketing.amenityIds ?? [],
    maxGuests: marketing.maxGuests,
    featured: marketing.featured,
    sortOrder: marketing.sortOrder,
  };
}