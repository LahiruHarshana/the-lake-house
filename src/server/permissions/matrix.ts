export const ROLES = [
  "SUPER_ADMIN",
  "PROPERTY_MANAGER",
  "RESERVATION_STAFF",
  "CONTENT_EDITOR",
  "VIEWER",
] as const;

export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "dashboard.read",
  "settings.read",
  "settings.write",
  "settings.booking.manage",
  "rooms.read",
  "rooms.write",
  "rooms.publish",
  "inventory.read",
  "inventory.write",
  "amenities.read",
  "amenities.write",
  "bookings.read",
  "bookings.create",
  "bookings.update",
  "bookings.confirm",
  "bookings.decline",
  "bookings.cancel",
  "bookings.amend",
  "bookings.assign-room",
  "bookings.check-in",
  "bookings.check-in.housekeeping-override",
  "bookings.check-out",
  "bookings.no-show",
  "availability.read",
  "availability.manage",
  "guests.read",
  "guests.manage",
  "rates.read",
  "rates.manage",
  "payments.read",
  "payments.record",
  "payments.reverse",
  "media.read",
  "media.write",
  "content.read",
  "content.write",
  "content.publish",
  "enquiries.read",
  "enquiries.write",
  "reviews.read",
  "reviews.write",
  "reports.bookings",
  "reports.occupancy",
  "reports.payments",
  "users.read",
  "users.write",
  "notifications.read",
  "notifications.write",
  "audit.read",
  "email.test",
  "email.retry",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ALL = new Set<Permission>(PERMISSIONS);

const RESERVATION_BOOKING: Permission[] = [
  "bookings.read",
  "bookings.create",
  "bookings.update",
  "bookings.confirm",
  "bookings.decline",
  "bookings.cancel",
  "bookings.amend",
  "bookings.assign-room",
  "bookings.check-in",
  "bookings.check-out",
  "bookings.no-show",
];

const MATRIX: Record<Role, ReadonlySet<Permission>> = {
  SUPER_ADMIN: ALL,
  PROPERTY_MANAGER: new Set([
    "dashboard.read",
    "settings.read",
    "settings.write",
    "settings.booking.manage",
    "bookings.check-in.housekeeping-override",
    "rooms.read",
    "rooms.write",
    "rooms.publish",
    "inventory.read",
    "inventory.write",
    "amenities.read",
    "amenities.write",
    ...RESERVATION_BOOKING,
    "availability.read",
    "availability.manage",
    "guests.read",
    "guests.manage",
    "rates.read",
    "rates.manage",
    "payments.read",
    "payments.record",
    "payments.reverse",
    "media.read",
    "media.write",
    "content.read",
    "content.write",
    "content.publish",
    "reports.bookings",
    "reports.occupancy",
    "reports.payments",
    "enquiries.read",
    "enquiries.write",
    "reviews.read",
    "email.test",
    "email.retry",
    "notifications.read",
    "notifications.write",
  ]),
  RESERVATION_STAFF: new Set([
    "dashboard.read",
    "notifications.read",
    ...RESERVATION_BOOKING,
    "availability.read",
    "availability.manage",
    "guests.read",
    "guests.manage",
    "rates.read",
    "payments.read",
    "payments.record",
    "enquiries.read",
    "enquiries.write",
    "reports.bookings",
    "reports.occupancy",
  ]),
  CONTENT_EDITOR: new Set([
    "dashboard.read",
    "media.read",
    "media.write",
    "content.read",
    "content.write",
    "content.publish",
    "rooms.read",
    "amenities.read",
    "enquiries.read",
    "reviews.read",
    "reviews.write",
  ]),
  VIEWER: new Set([
    "dashboard.read",
    "settings.read",
    "rooms.read",
    "inventory.read",
    "amenities.read",
    "bookings.read",
    "availability.read",
    "guests.read",
    "rates.read",
    "payments.read",
    "media.read",
    "content.read",
    "enquiries.read",
    "reviews.read",
    "reports.bookings",
    "reports.occupancy",
    "reports.payments",
    "audit.read",
  ]),
};

export function hasPermission(role: Role, permission: Permission) {
  return MATRIX[role].has(permission);
}

export function hasEveryPermission(role: Role, permissions: Permission[]) {
  return permissions.every((permission) => hasPermission(role, permission));
}

export function permissionsFor(role: Role) {
  return [...MATRIX[role]];
}

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}