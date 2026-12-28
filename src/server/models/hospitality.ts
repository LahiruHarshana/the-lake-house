import mongoose from "mongoose";
import {
  amenityScopes,
  bookingConfirmationModes,
  bookingModes,
  bookingPaymentMethods,
  bookingRoomAllocationStatuses,
  bookingSources,
  bookingStatuses,
  commercialModes,
  housekeepingStatuses,
  operationalStatuses,
  paymentStatuses,
  publicationStatuses,
} from "@/server/models/enums";

const moneySchema = new mongoose.Schema(
  {
    amountMinor: { type: Number, required: true },
    currency: { type: String, required: true, uppercase: true, trim: true },
  },
  { _id: false },
);

const roomGalleryItemSchema = new mongoose.Schema(
  {
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", required: true },
    caption: { type: String, default: "" },
    alt: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: true },
);

const roomMarketingSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    maxGuests: { type: Number, default: null },
    maxAdults: { type: Number, default: null },
    maxChildren: { type: Number, default: null },
    bedroomCount: { type: Number, default: null },
    bedConfigurations: { type: [String], default: [] },
    bathroom: { type: String, default: "" },
    bathroomCount: { type: Number, default: null },
    size: { type: String, default: "" },
    sizeUnit: { type: String, default: "" },
    viewType: { type: String, default: "" },
    features: { type: [String], default: [] },
    amenityIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Amenity" }],
    coverImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    galleryImageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset" }],
    galleryItems: { type: [roomGalleryItemSchema], default: [] },
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    baseRate: { type: moneySchema, default: null },
    priceVisible: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    seoImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false },
);

const propertySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    timezone: { type: String, required: true, default: "Asia/Colombo" },
    defaultCurrency: { type: String, required: true, default: "LKR" },
    commercialMode: { type: String, enum: commercialModes, default: "BOTH" },
    bookingMode: { type: String, enum: bookingModes, default: "REQUEST" },
    bookingEnabled: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const roomTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    maxGuests: { type: Number, default: null },
    maxAdults: { type: Number, default: null },
    maxChildren: { type: Number, default: null },
    bedroomCount: { type: Number, default: null },
    bedConfigurations: { type: [String], default: [] },
    bathroom: { type: String, default: "" },
    bathroomCount: { type: Number, default: null },
    size: { type: String, default: "" },
    sizeUnit: { type: String, default: "" },
    viewType: { type: String, default: "" },
    features: { type: [String], default: [] },
    amenityIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Amenity" }],
    coverImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    galleryImageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset" }],
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    baseRate: { type: moneySchema, default: null },
    priceVisible: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    publicationStatus: { type: String, enum: publicationStatuses, default: "DRAFT", index: true },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    seoImageId: { type: mongoose.Schema.Types.ObjectId, ref: "MediaAsset", default: null },
    sortOrder: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    publishedAt: { type: Date, default: null },
    revision: { type: Number, default: 1 },
    draft: { type: roomMarketingSchema, default: null },
    published: { type: roomMarketingSchema, default: null },
    hasUnpublishedChanges: { type: Boolean, default: false },
  },
  { timestamps: true, optimisticConcurrency: true },
);

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    roomNumber: { type: String, default: "", trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: "RoomType", required: true, index: true },
    operationalStatus: { type: String, enum: operationalStatuses, default: "ACTIVE", index: true },
    housekeepingStatus: { type: String, enum: housekeepingStatuses, default: "CLEAN" },
    internalNotes: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const amenitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: "" },
    iconKey: { type: String, default: "" },
    category: { type: String, default: "General Facilities" },
    scope: { type: String, enum: amenityScopes, default: "PROPERTY" },
    active: { type: Boolean, default: true, index: true },
    publicationStatus: { type: String, enum: publicationStatuses, default: "PUBLISHED" },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const ratePlanSchema = new mongoose.Schema(
  {
    code: { type: String, default: "", trim: true, uppercase: true },
    name: { type: String, required: true },
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: "RoomType", default: null, index: true },
    entireVilla: { type: Boolean, default: false },
    currency: { type: String, required: true, default: "LKR" },
    nightlyAmountMinor: { type: Number, required: true },
    effectiveFrom: { type: String, default: null },
    effectiveTo: { type: String, default: null },
    active: { type: Boolean, default: false, index: true },
    archivedAt: { type: Date, default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

const seasonalRateSchema = new mongoose.Schema(
  {
    ratePlanId: { type: mongoose.Schema.Types.ObjectId, ref: "RatePlan", required: true, index: true },
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: "RoomType", default: null, index: true },
    name: { type: String, required: true },
    startsOn: { type: String, required: true },
    endsOn: { type: String, required: true },
    nightlyAmountMinor: { type: Number, required: true },
    priority: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const rateOverrideSchema = new mongoose.Schema(
  {
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: "RoomType", required: true, index: true },
    ratePlanId: { type: mongoose.Schema.Types.ObjectId, ref: "RatePlan", default: null },
    night: { type: String, required: true, index: true },
    nightlyAmountMinor: { type: Number, required: true },
    reason: { type: String, default: "" },
    active: { type: Boolean, default: true, index: true },
    archivedAt: { type: Date, default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

rateOverrideSchema.index({ roomTypeId: 1, night: 1, active: 1 });

const bookingRevisionSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    revision: { type: Number, required: true },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reason: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const availabilityBlockSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true, index: true },
    startsOn: { type: String, required: true },
    endsOn: { type: String, required: true },
    blockType: { type: String, default: "MAINTENANCE" },
    reason: { type: String, default: "" },
    internalNotes: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

const roomNightInventorySchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    night: { type: String, required: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    status: { type: String, enum: ["HELD", "RESERVED"], required: true },
  },
  { timestamps: true },
);

roomNightInventorySchema.index({ roomId: 1, night: 1 }, { unique: true });

const bookingRoomSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: "RoomType", required: true, index: true },
    physicalRoomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", default: null, index: true },
    adults: { type: Number, default: 1 },
    children: { type: Number, default: 0 },
    checkIn: { type: String, required: true },
    checkOut: { type: String, required: true },
    nightlyRates: {
      type: [{ night: String, amountMinor: Number }],
      default: [],
    },
    subtotalMinor: { type: Number, required: true },
    allocationStatus: { type: String, enum: bookingRoomAllocationStatuses, default: "REQUESTED" },
  },
  { timestamps: true },
);

const bookingSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    publicAccessToken: { type: String, unique: true, sparse: true, index: true },
    publicAccessTokenHash: { type: String, unique: true, sparse: true, index: true },
    idempotencyKey: { type: String, unique: true, sparse: true },
    status: { type: String, enum: bookingStatuses, required: true, index: true },
    paymentStatus: { type: String, enum: paymentStatuses, default: "UNPAID" },
    source: { type: String, enum: bookingSources, required: true },
    externalReference: { type: String, default: "" },
    enquiryId: { type: mongoose.Schema.Types.ObjectId, ref: "Enquiry", default: null, index: true },
    guestId: { type: mongoose.Schema.Types.ObjectId, ref: "Guest", default: null, index: true },
    guestName: { type: String, default: "" },
    guestEmail: { type: String, default: "", index: true },
    guestPhone: { type: String, default: "" },
    guestCountry: { type: String, default: "" },
    checkIn: { type: String, required: true },
    checkOut: { type: String, required: true },
    nights: { type: Number, required: true },
    adults: { type: Number, required: true },
    children: { type: Number, default: 0 },
    roomCount: { type: Number, default: 1 },
    entireVilla: { type: Boolean, default: false },
    roomIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Room" }],
    rateSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    quotationVersion: { type: String, default: "" },
    subtotalMinor: { type: Number, required: true },
    discountMinor: { type: Number, default: 0 },
    taxMinor: { type: Number, default: 0 },
    totalMinor: { type: Number, required: true },
    totalPaidMinor: { type: Number, default: 0 },
    currency: { type: String, required: true },
    specialRequests: { type: String, default: "" },
    internalNotes: { type: String, default: "" },
    declineReason: { type: String, default: "" },
    cancellationReason: { type: String, default: "" },
    confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    confirmedAt: { type: Date, default: null },
    checkedInAt: { type: Date, default: null },
    checkedOutAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    revision: { type: Number, default: 1 },
  },
  { timestamps: true, optimisticConcurrency: true },
);

bookingSchema.index({ checkIn: 1, checkOut: 1 });

const bookingStatusHistorySchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    fromStatus: { type: String, default: null },
    toStatus: { type: String, enum: bookingStatuses, required: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    note: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const guestSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: "" },
    country: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

const paymentSchema = new mongoose.Schema(
  {
    reference: { type: String, default: "" },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    amountMinor: { type: Number, required: true },
    currency: { type: String, required: true },
    status: { type: String, enum: paymentStatuses, required: true },
    method: { type: String, default: "CASH" },
    providerReference: { type: String, default: "" },
    receivedAt: { type: Date, default: null },
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    note: { type: String, default: "" },
    recordStatus: { type: String, default: "ACTIVE" },
  },
  { timestamps: true },
);

const bookingSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    engineOperational: { type: Boolean, default: false },
    bookingMode: { type: String, default: "INDIVIDUAL_ROOM" },
    confirmationMode: { type: String, enum: bookingConfirmationModes, default: "MANUAL" },
    paymentMethod: { type: String, enum: bookingPaymentMethods, default: "PAY_AT_PROPERTY" },
    currency: { type: String, default: "LKR" },
    timezone: { type: String, default: "Asia/Colombo" },
    checkInTime: { type: String, default: "14:00" },
    checkOutTime: { type: String, default: "11:00" },
    minimumStayNights: { type: Number, default: 1 },
    maximumStayNights: { type: Number, default: null },
    guestInstructions: { type: String, default: "" },
    notificationRecipients: { type: [String], default: [] },
    cancellationPolicyRef: { type: String, default: "" },
  },
  { timestamps: true },
);

function register<T>(name: string, schema: mongoose.Schema<T>) {
  return (mongoose.models[name] as mongoose.Model<T> | undefined) ?? mongoose.model<T>(name, schema);
}

export const PropertyModel = register("Property", propertySchema);
export const RoomTypeModel = register("RoomType", roomTypeSchema);
export const RoomModel = register("Room", roomSchema);
export const AmenityModel = register("Amenity", amenitySchema);
export const RatePlanModel = register("RatePlan", ratePlanSchema);
export const SeasonalRateModel = register("SeasonalRate", seasonalRateSchema);
export const RateOverrideModel = register("RateOverride", rateOverrideSchema);
export const AvailabilityBlockModel = register("AvailabilityBlock", availabilityBlockSchema);
export const RoomNightInventoryModel = register("RoomNightInventory", roomNightInventorySchema);
export const BookingModel = register("Booking", bookingSchema);
export const BookingRoomModel = register("BookingRoom", bookingRoomSchema);
export const BookingStatusHistoryModel = register("BookingStatusHistory", bookingStatusHistorySchema);
export const GuestModel = register("Guest", guestSchema);
export const PaymentModel = register("Payment", paymentSchema);
export const BookingSettingsModel = register("BookingSettings", bookingSettingsSchema);
export const BookingRevisionModel = register("BookingRevision", bookingRevisionSchema);
