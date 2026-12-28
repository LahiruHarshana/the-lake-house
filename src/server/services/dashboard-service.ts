import "server-only";
import { integrationSnapshot, isDatabaseConfigured } from "@/config/env";
import { databaseHealth } from "@/server/db/mongoose";
import {
  AvailabilityBlockModel,
  BookingModel,
  EmailNotificationModel,
  EnquiryModel,
  MediaAssetModel,
  PageModel,
  RoomModel,
  RoomTypeModel,
  UserModel,
} from "@/server/models";
import { propertyDateStamp } from "@/lib/stay-dates";
import { connectToDatabase } from "@/server/db/mongoose";
import { listRecentAuditLogs } from "@/server/services/audit-service";

export async function getDashboardSnapshot() {
  const integrations = integrationSnapshot();
  const database = await databaseHealth();
  if (!isDatabaseConfigured() || database.status !== "connected") {
    return { integrations, database, counts: null, activity: [] };
  }
  await connectToDatabase();
  const [
    roomTypes,
    rooms,
    publishedRoomTypes,
    draftRoomTypes,
    maintenanceRooms,
    bookings,
    pendingBookings,
    confirmedUpcoming,
    arrivalsToday,
    departuresToday,
    checkedIn,
    blockedRooms,
    outstandingMinor,
    enquiries,
    media,
    users,
    publishedPages,
    dirtyRooms,
    inspectingRooms,
    readyRooms,
    failedEmails,
    activity,
  ] = await Promise.all([
    RoomTypeModel.countDocuments({ publicationStatus: { $ne: "ARCHIVED" } }),
    RoomModel.countDocuments({ archivedAt: null }),
    RoomTypeModel.countDocuments({ publicationStatus: "PUBLISHED" }),
    RoomTypeModel.countDocuments({ publicationStatus: "DRAFT" }),
    RoomModel.countDocuments({ operationalStatus: "MAINTENANCE", archivedAt: null }),
    BookingModel.countDocuments(),
    BookingModel.countDocuments({ status: "PENDING" }),
    BookingModel.countDocuments({ status: "CONFIRMED", checkIn: { $gte: propertyDateStamp() } }),
    BookingModel.countDocuments({ status: { $in: ["CONFIRMED", "CHECKED_IN"] }, checkIn: propertyDateStamp() }),
    BookingModel.countDocuments({ status: { $in: ["CONFIRMED", "CHECKED_IN"] }, checkOut: propertyDateStamp() }),
    BookingModel.countDocuments({ status: "CHECKED_IN" }),
    AvailabilityBlockModel.countDocuments({ startsOn: { $lte: propertyDateStamp() }, endsOn: { $gt: propertyDateStamp() } }),
    BookingModel.aggregate([
      { $match: { status: { $in: ["CONFIRMED", "CHECKED_IN"] } } },
      { $project: { outstanding: { $subtract: ["$totalMinor", { $ifNull: ["$totalPaidMinor", 0] }] } } },
      { $group: { _id: null, total: { $sum: "$outstanding" } } },
    ]).then((rows) => rows[0]?.total ?? 0),
    EnquiryModel.countDocuments({ status: { $in: ["NEW", "READ", "IN_PROGRESS"] } }),
    MediaAssetModel.countDocuments(),
    UserModel.countDocuments({ disabled: false }),
    PageModel.countDocuments({ publicationStatus: "PUBLISHED" }),
    RoomModel.countDocuments({ archivedAt: null, housekeepingStatus: "DIRTY" }),
    RoomModel.countDocuments({ archivedAt: null, housekeepingStatus: "INSPECTING" }),
    RoomModel.countDocuments({ archivedAt: null, housekeepingStatus: "CLEAN", operationalStatus: "ACTIVE" }),
    EmailNotificationModel.countDocuments({ deliveryStatus: "FAILED" }),
    listRecentAuditLogs(8),
  ]);
  return {
    integrations,
    database,
    counts: {
      roomTypes,
      rooms,
      publishedRoomTypes,
      draftRoomTypes,
      maintenanceRooms,
      bookings,
      pendingBookings,
      confirmedUpcoming,
      arrivalsToday,
      departuresToday,
      checkedIn,
      blockedRooms,
      outstandingMinor,
      enquiries,
      media,
      users,
      publishedPages,
      dirtyRooms,
      inspectingRooms,
      readyRooms,
      failedEmails,
    },
    activity,
    propertyDate: propertyDateStamp(),
  };
}
