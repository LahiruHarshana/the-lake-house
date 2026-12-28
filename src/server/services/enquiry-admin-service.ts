import "server-only";
import { connectToDatabase } from "@/server/db/mongoose";
import { EnquiryModel } from "@/server/models";

const ACTIVE_STATUSES = ["NEW", "IN_PROGRESS", "RESPONDED", "READ"] as const;

export async function listEnquiries(query: {
  q?: string;
  status?: string;
  type?: string;
  page: number;
  limit: number;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.type) filter.type = query.type;
  if (query.q) {
    filter.$or = [
      { name: { $regex: query.q, $options: "i" } },
      { email: { $regex: query.q, $options: "i" } },
      { reference: { $regex: query.q, $options: "i" } },
    ];
  }
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    EnquiryModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    EnquiryModel.countDocuments(filter),
  ]);
  return {
    items: items.map(serializeEnquiry),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function getEnquiry(id: string) {
  await connectToDatabase();
  const enquiry = await EnquiryModel.findById(id).lean();
  return enquiry ? serializeEnquiry(enquiry) : null;
}

export async function updateEnquiry(
  id: string,
  input: { status?: string; internalNotes?: string; assignedTo?: string | null },
) {
  await connectToDatabase();
  const enquiry = await EnquiryModel.findById(id);
  if (!enquiry) return null;
  if (input.status) enquiry.status = input.status as typeof enquiry.status;
  if (input.internalNotes !== undefined) enquiry.internalNotes = input.internalNotes;
  if (input.assignedTo !== undefined) {
    enquiry.assignedTo = input.assignedTo as unknown as typeof enquiry.assignedTo;
  }
  if (input.status && input.status !== "NEW" && !enquiry.readAt) {
    enquiry.readAt = new Date();
  }
  await enquiry.save();
  return serializeEnquiry(enquiry.toObject());
}

export async function countUnreadEnquiries() {
  await connectToDatabase();
  return EnquiryModel.countDocuments({ status: { $in: ACTIVE_STATUSES } });
}

function serializeEnquiry(item: {
  _id: unknown;
  reference?: string;
  type: string;
  subject?: string;
  name: string;
  email: string;
  phone?: string;
  checkIn?: string | null;
  checkOut?: string | null;
  guests?: number | null;
  roomPreference?: string;
  message: string;
  status: string;
  internalNotes?: string;
  convertedBookingId?: unknown;
  createdAt?: Date;
  updatedAt?: Date;
}) {
  return {
    id: String(item._id),
    reference: item.reference ?? "",
    type: item.type,
    subject: item.subject ?? "",
    name: item.name,
    email: item.email,
    phone: item.phone ?? "",
    checkIn: item.checkIn,
    checkOut: item.checkOut,
    guests: item.guests ?? null,
    roomPreference: item.roomPreference ?? "",
    message: item.message,
    status: item.status,
    internalNotes: item.internalNotes ?? "",
    convertedBookingId: item.convertedBookingId ? String(item.convertedBookingId) : null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}