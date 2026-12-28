export type AdminNavItem = {
  href: string;
  label: string;
  phase: string;
  enabled: boolean;
};

export type AdminNavGroup = {
  title: string;
  items: AdminNavItem[];
};

export const adminNavigationGroups: AdminNavGroup[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard", phase: "Phase 05", enabled: true }],
  },
  {
    title: "Reservations",
    items: [
      { href: "/admin/bookings", label: "Bookings", phase: "Phase 04", enabled: true },
      { href: "/admin/enquiries", label: "Booking requests", phase: "Phase 03", enabled: true },
      { href: "/admin/bookings/calendar", label: "Calendar", phase: "Phase 04", enabled: true },
      { href: "/admin/bookings/arrivals", label: "Arrivals", phase: "Phase 04", enabled: true },
      { href: "/admin/bookings/departures", label: "Departures", phase: "Phase 04", enabled: true },
    ],
  },
  {
    title: "Accommodation",
    items: [
      { href: "/admin/rooms", label: "Room types", phase: "Phase 03", enabled: true },
      { href: "/admin/room-inventory", label: "Physical rooms", phase: "Phase 03", enabled: true },
      { href: "/admin/amenities", label: "Amenities", phase: "Phase 03", enabled: true },
      { href: "/admin/availability/blocks", label: "Availability blocks", phase: "Phase 04", enabled: true },
      { href: "/admin/housekeeping", label: "Housekeeping", phase: "Phase 05", enabled: true },
    ],
  },
  {
    title: "Guests & finance",
    items: [
      { href: "/admin/guests", label: "Guests", phase: "Phase 04", enabled: true },
      { href: "/admin/payments", label: "Payments", phase: "Phase 04", enabled: true },
      { href: "/admin/rates", label: "Rates", phase: "Phase 04", enabled: true },
      { href: "/admin/reports/bookings", label: "Reports", phase: "Phase 04", enabled: true },
    ],
  },
  {
    title: "Website",
    items: [
      { href: "/admin/website/pages", label: "Pages", phase: "Phase 03", enabled: true },
      { href: "/admin/blog", label: "Journal", phase: "Phase 03", enabled: true },
      { href: "/admin/offers", label: "Offers", phase: "Phase 03", enabled: true },
      { href: "/admin/gallery", label: "Gallery", phase: "Phase 03", enabled: true },
      { href: "/admin/experiences", label: "Experiences", phase: "Phase 03", enabled: true },
      { href: "/admin/dining", label: "Dining", phase: "Phase 03", enabled: true },
      { href: "/admin/website/navigation", label: "Navigation", phase: "Phase 03", enabled: true },
      { href: "/admin/media", label: "Media library", phase: "Phase 03", enabled: true },
    ],
  },
  {
    title: "Communications",
    items: [
      { href: "/admin/notifications", label: "Notifications", phase: "Phase 05", enabled: true },
      { href: "/admin/email/notifications", label: "Email delivery", phase: "Phase 03B", enabled: true },
    ],
  },
  {
    title: "Administration",
    items: [
      { href: "/admin/users", label: "Staff users", phase: "Phase 05", enabled: true },
      { href: "/admin/account", label: "My account", phase: "Phase 05", enabled: true },
      { href: "/admin/settings", label: "Site settings", phase: "Phase 03", enabled: true },
      { href: "/admin/settings/booking", label: "Booking settings", phase: "Phase 04", enabled: true },
      { href: "/admin/system-health", label: "System health", phase: "Phase 05", enabled: true },
      { href: "/admin/audit-logs", label: "Audit logs", phase: "Phase 03", enabled: true },
    ],
  },
];

/** @deprecated Use grouped navigation in the admin shell. */
export const adminNavigation = adminNavigationGroups.flatMap((group) => group.items);