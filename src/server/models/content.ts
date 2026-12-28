import mongoose from "mongoose";
import {
  emailDeliveryStates,
  enquiryStatuses,
  experienceProviderTypes,
  mediaUploadStatuses,
  navigationPlacements,
  publicationStatuses,
} from "@/server/models/enums";

const mediaAssetSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true },
    secureUrl: { type: String, required: true },
    resourceType: { type: String, enum: ["image", "video", "raw"], required: true },
    format: { type: String, default: "" },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    bytes: { type: Number, default: null },
    duration: { type: Number, default: null },
    alt: { type: String, default: "" },
    caption: { type: String, default: "" },
    category: { type: String, default: "property" },
    folder: { type: String, default: "" },
    originalFilename: { type: String, default: "" },
    usageReferences: { type: [String], default: [] },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    uploadStatus: { type: String, enum: mediaUploadStatuses, default: "VERIFIED" },
    cloudinaryAssetId: { type: String, default: "" },
  },
  { timestamps: true },
);

mediaAssetSchema.index({ category: 1, createdAt: -1 });
mediaAssetSchema.index({ alt: "text", caption: "text", originalFilename: "text" });

const pageSectionSchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    visible: { type: Boolean, default: true },
    content: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { _id: true },
);

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    seoImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    publicationStatus: { type: String, enum: publicationStatuses, default: "DRAFT", index: true },
    draftSections: { type: [pageSectionSchema], default: [] },
    publishedSections: { type: [pageSectionSchema], default: [] },
    sections: { type: [pageSectionSchema], default: [] },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    publishedAt: { type: Date, default: null },
    revision: { type: Number, default: 1 },
  },
  { timestamps: true, optimisticConcurrency: true },
);

const navigationItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    href: { type: String, required: true },
    visible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    placement: { type: String, enum: navigationPlacements, default: "HEADER" },
    openInNewTab: { type: Boolean, default: false },
  },
  { _id: true },
);

const navigationSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    items: { type: [navigationItemSchema], default: [] },
  },
  { timestamps: true },
);

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    summary: { type: String, default: "" },
    description: { type: String, default: "" },
    category: { type: String, default: "" },
    locationDescription: { type: String, default: "" },
    providerType: { type: String, enum: experienceProviderTypes, default: "NEARBY_ATTRACTION" },
    providedByProperty: { type: Boolean, default: false },
    externalUrl: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    publicationStatus: { type: String, enum: publicationStatuses, default: "DRAFT" },
    sortOrder: { type: Number, default: 0 },
    coverImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    galleryImageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset" }],
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true },
);

const diningSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    summary: { type: String, default: "" },
    description: { type: String, default: "" },
    services: { type: [String], default: [] },
    mealInformation: { type: String, default: "" },
    enquiryCtaLabel: { type: String, default: "Enquire about dining" },
    enquiryCtaHref: { type: String, default: "/contact" },
    coverImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    galleryImageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset" }],
    publicationStatus: { type: String, enum: publicationStatuses, default: "DRAFT" },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const galleryCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: "" },
    publicationStatus: { type: String, enum: publicationStatuses, default: "DRAFT", index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const galleryItemSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "GalleryCategory", required: true, index: true },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", required: true },
    caption: { type: String, default: "" },
    alt: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    publicationStatus: { type: String, enum: publicationStatuses, default: "DRAFT", index: true },
  },
  { timestamps: true },
);

const offerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    summary: { type: String, default: "" },
    description: { type: String, default: "" },
    terms: { type: String, default: "" },
    ctaLabel: { type: String, default: "" },
    ctaHref: { type: String, default: "" },
    coverImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    galleryImageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset" }],
    sortOrder: { type: Number, default: 0 },
    publicationStatus: { type: String, enum: publicationStatuses, default: "DRAFT", index: true },
    startsOn: { type: String, default: null },
    endsOn: { type: String, default: null },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    draftSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    publishedSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    publishedAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

const reviewSchema = new mongoose.Schema(
  {
    guestName: { type: String, default: "" },
    source: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: null },
    body: { type: String, required: true },
    publishedOn: { type: String, default: null },
    authorizedName: { type: Boolean, default: false },
    moderationStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },
  },
  { timestamps: true },
);

const enquirySchema = new mongoose.Schema(
  {
    reference: { type: String, unique: true, sparse: true },
    type: { type: String, enum: ["GENERAL", "BOOKING_REQUEST"], required: true, index: true },
    subject: { type: String, default: "" },
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    checkIn: { type: String, default: null },
    checkOut: { type: String, default: null },
    guests: { type: Number, default: null },
    roomPreference: { type: String, default: "" },
    message: { type: String, required: true },
    consent: { type: Boolean, required: true },
    source: { type: String, default: "website" },
    status: { type: String, enum: enquiryStatuses, default: "NEW", index: true },
    readAt: { type: Date, default: null },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    internalNotes: { type: String, default: "" },
    convertedBookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null, index: true },
  },
  { timestamps: true },
);

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, default: "" },
    body: { type: String, default: "" },
    blocks: [{ type: mongoose.Schema.Types.Mixed }],
    category: { type: String, default: "Journal" },
    tags: [{ type: String }],
    authorName: { type: String, default: "The Lake House Koggala" },
    coverImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    galleryImageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset" }],
    seoImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    publicationStatus: { type: String, enum: publicationStatuses, default: "DRAFT", index: true },
    draftSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    publishedSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    publishedAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

const newsletterSubscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    consentAt: { type: Date, required: true },
    unsubscribedAt: { type: Date, default: null },
    tokenHash: { type: String, required: true },
  },
  { timestamps: true },
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    propertyName: { type: String, default: "The Lake House Koggala" },
    tagline: { type: String, default: "" },
    propertyDescription: { type: String, default: "" },
    timezone: { type: String, default: "Asia/Colombo" },
    defaultCurrency: { type: String, default: "LKR" },
    defaultLanguage: { type: String, default: "en" },
    logoMediaId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    altLogoMediaId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    faviconMediaId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    defaultSeoTitle: { type: String, default: "" },
    defaultSeoDescription: { type: String, default: "" },
    defaultSeoImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    contactEmail: { type: String, default: "" },
    enquiryEmail: { type: String, default: "" },
    phones: { type: [String], default: [] },
    whatsapp: { type: String, default: "" },
    address: { type: String, default: "" },
    mapsUrl: { type: String, default: "" },
    socialLinks: { type: [{ label: String, href: String }], default: [] },
    bookingExplanation: { type: String, default: "" },
    checkInInfo: { type: String, default: "" },
    checkOutInfo: { type: String, default: "" },
    enquiryRetentionDays: { type: Number, default: null },
    indexingEnabled: { type: Boolean, default: false },
    footerBackgroundMediaId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    footerHeading: { type: String, default: "" },
    footerDescription: { type: String, default: "" },
    footerCtaLabel: { type: String, default: "" },
    footerCtaHref: { type: String, default: "" },
    newsletterEnabled: { type: Boolean, default: false },
    integrationHealth: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

const emailNotificationSchema = new mongoose.Schema(
  {
    enquiryId: { type: mongoose.Schema.Types.ObjectId, ref: "Enquiry", default: null, index: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null, index: true },
    template: { type: String, required: true },
    recipient: { type: String, required: true },
    deliveryStatus: { type: String, enum: emailDeliveryStates, default: "PENDING", index: true },
    attemptCount: { type: Number, default: 0 },
    lastAttemptAt: { type: Date, default: null },
    sentAt: { type: Date, default: null },
    failureMessage: { type: String, default: "" },
    idempotencyKey: { type: String, unique: true, sparse: true },
  },
  { timestamps: true },
);

function register<T>(name: string, schema: mongoose.Schema<T>) {
  return (mongoose.models[name] as mongoose.Model<T> | undefined) ?? mongoose.model<T>(name, schema);
}

export const MediaAssetModel = register("MediaAsset", mediaAssetSchema);
export const PageModel = register("Page", pageSchema);
export const NavigationModel = register("Navigation", navigationSchema);
export const ExperienceModel = register("Experience", experienceSchema);
export const DiningModel = register("Dining", diningSchema);
export const OfferModel = register("Offer", offerSchema);
export const ReviewModel = register("Review", reviewSchema);
export const EnquiryModel = register("Enquiry", enquirySchema);
export const BlogPostModel = register("BlogPost", blogPostSchema);
export const NewsletterSubscriberModel = register("NewsletterSubscriber", newsletterSubscriberSchema);
export const GalleryCategoryModel = register("GalleryCategory", galleryCategorySchema);
export const GalleryItemModel = register("GalleryItem", galleryItemSchema);
export const SiteSettingsModel = register("SiteSettings", siteSettingsSchema);
export const EmailNotificationModel = register("EmailNotification", emailNotificationSchema);

export const SECTION_TYPES = [
  "INTRODUCTION",
  "EDITORIAL_SPLIT",
  "PROPERTY_HIGHLIGHTS",
  "FEATURED_ROOMS",
  "MEDIA_SHOWCASE",
  "ABOUT_PREVIEW",
  "EXPERIENCE_GRID",
  "DINING_PREVIEW",
  "AMENITIES",
  "GALLERY",
  "LOCATION",
  "BOOKING_CTA",
  "TEXT_CONTENT",
] as const;

/** Sections managed by the CMS on the public site (cinematic hero excluded). */
export const EDITABLE_HOME_SECTION_KEYS = [
  "welcome",
  "stay",
  "showcase",
  "story",
  "experiences",
  "dining",
  "amenities",
  "gallery",
  "location",
  "invite",
] as const;
