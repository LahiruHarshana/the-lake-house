import "server-only";
import { writeAudit as persistAudit } from "@/server/repositories/auth-repository";

export async function writeAudit(input: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}) {
  await persistAudit(input);
}

export async function listRecentAuditLogs(limit = 12) {
  const result = await listAuditLogs({ limit, page: 1 });
  return result.items;
}

export async function listAuditLogs(query: {
  limit: number;
  page: number;
  action?: string;
  entityType?: string;
  actorId?: string;
  search?: string;
  from?: string;
  to?: string;
}) {
  const { AuditLogModel, UserModel } = await import("@/server/models");
  const { connectToDatabase } = await import("@/server/db/mongoose");
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (query.action) filter.action = query.action;
  if (query.entityType) filter.entityType = query.entityType;
  if (query.actorId) filter.actorId = query.actorId;
  if (query.from || query.to) {
    const createdAt: Record<string, Date> = {};
    if (query.from) createdAt.$gte = new Date(`${query.from}T00:00:00.000Z`);
    if (query.to) createdAt.$lte = new Date(`${query.to}T23:59:59.999Z`);
    filter.createdAt = createdAt;
  }
  if (query.search?.trim()) {
    const term = query.search.trim();
    filter.$or = [
      { action: { $regex: term, $options: "i" } },
      { entityType: { $regex: term, $options: "i" } },
      { entityId: { $regex: term, $options: "i" } },
    ];
  }
  const skip = (query.page - 1) * query.limit;
  const [logs, total] = await Promise.all([
    AuditLogModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    AuditLogModel.countDocuments(filter),
  ]);
  const actorIds = [...new Set(logs.map((log) => (log.actorId ? String(log.actorId) : "")).filter(Boolean))];
  const actors = actorIds.length
    ? await UserModel.find({ _id: { $in: actorIds } })
        .select("name email")
        .lean()
    : [];
  const actorMap = new Map(actors.map((row) => [String(row._id), row]));
  return {
    items: logs.map((log) => {
      const actor = log.actorId ? actorMap.get(String(log.actorId)) : null;
      return {
        id: String(log._id),
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        actorId: log.actorId ? String(log.actorId) : null,
        actorName: actor?.name ?? null,
        actorEmail: actor?.email ?? null,
        metadata: log.metadata ?? {},
        ip: log.ip ?? "",
        createdAt: log.createdAt,
      };
    }),
    total,
    page: query.page,
    limit: query.limit,
  };
}