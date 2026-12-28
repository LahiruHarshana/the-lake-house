/**
 * Typed copy for public pages. Phase 03 can replace this with CMS records.
 */
import { propertyProfile } from "@/content/property";

export const homeSections = {
  welcome: {
    eyebrow: "Welcome to The Lake House",
    heading: "A quieter side of Sri Lanka.",
    lead:
      "Discover a peaceful lakeside retreat surrounded by the natural beauty of Koggala, where thoughtful spaces and tranquil surroundings invite you to slow down.",
    cta: { label: "Read Our Story", href: "/about" },
  },
  stay: {
    eyebrow: "Stay with us",
    heading: "Beautiful spaces. Peaceful moments.",
    cta: { label: "View all rooms", href: "/rooms" },
  },
  showcase: {
    heading: "Immerse yourself in tranquillity.",
    body: propertyProfile.support,
  },
  story: {
    eyebrow: "Our story",
    heading: "Inspired by nature.",
    body: propertyProfile.summary,
    cta: { label: "Read Our Story", href: "/about" },
  },
  experiences: {
    eyebrow: "Beyond your stay",
    heading: "Discover more, at your own pace.",
    cta: { label: "View experiences", href: "/experiences" },
  },
  dining: {
    eyebrow: "Dining",
    heading: "Moments to savour.",
    body:
      "The chef cooks from guest requests each morning, using fresh local produce. Meals are charged at the cost of the ingredients, not a hotel menu price.",
    cta: { label: "Dining at the villa", href: "/dining" },
  },
  amenities: {
    eyebrow: "The property",
    heading: "Thoughtfully considered spaces.",
  },
  gallery: {
    eyebrow: "A closer look",
    heading: "Discover The Lake House.",
    cta: { label: "View gallery", href: "/gallery" },
  },
  location: {
    eyebrow: "Find us",
    heading: "Connected to nature. Away from the ordinary.",
  },
  invite: {
    heading: "Your lakeside escape awaits.",
    body: "Discover The Lake House Koggala and begin planning your stay.",
    primary: { label: "Book Your Stay", href: "/booking" },
    secondary: { label: "Contact Us", href: "/contact" },
  },
} as const;