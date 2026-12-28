import { adminNavigationGroups, type AdminNavGroup, type AdminNavItem } from "@/config/admin-nav";
import { hasPermission, type Permission, type Role } from "@/server/permissions/matrix";

export type AdminNavItemWithAccess = AdminNavItem & {
  permission?: Permission | Permission[];
};

export const adminNavigationWithAccess: Array<AdminNavGroup & { items: AdminNavItemWithAccess[] }> =
  adminNavigationGroups.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, permission: navPermissionForHref(item.href) })),
  }));

function navPermissionForHref(href: string): Permission | Permission[] | undefined {
  if (href === "/admin") return "dashboard.read";
  if (href.startsWith("/admin/bookings")) return "bookings.read";
  if (href === "/admin/enquiries") return "enquiries.read";
  if (href.startsWith("/admin/rooms") || href === "/admin/amenities") return "rooms.read";
  if (href === "/admin/room-inventory" || href === "/admin/housekeeping" || href === "/admin/availability/blocks")
    return "inventory.read";
  if (href.startsWith("/admin/guests")) return "guests.read";
  if (href === "/admin/payments") return "payments.read";
  if (href === "/admin/rates") return "rates.read";
  if (href.startsWith("/admin/reports")) return ["reports.bookings", "reports.occupancy", "reports.payments"];
  if (
    href.startsWith("/admin/website") ||
    href.startsWith("/admin/blog") ||
    href.startsWith("/admin/offers") ||
    href === "/admin/gallery" ||
    href === "/admin/experiences" ||
    href === "/admin/dining"
  )
    return "content.read";
  if (href === "/admin/media") return "media.read";
  if (href === "/admin/notifications") return "notifications.read";
  if (href === "/admin/email/notifications") return "settings.read";
  if (href === "/admin/users") return "users.read";
  if (href === "/admin/account") return "dashboard.read";
  if (href.startsWith("/admin/settings")) return "settings.read";
  if (href === "/admin/system-health") return "settings.read";
  if (href === "/admin/audit-logs") return "audit.read";
  return undefined;
}

export function canSeeAdminNavItem(role: Role, item: AdminNavItemWithAccess) {
  if (!item.enabled) return false;
  if (!item.permission) return true;
  const required = Array.isArray(item.permission) ? item.permission : [item.permission];
  return required.some((permission) => hasPermission(role, permission));
}

export function navigationForRole(role: Role) {
  return adminNavigationWithAccess
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canSeeAdminNavItem(role, item)),
    }))
    .filter((group) => group.items.length > 0);
}