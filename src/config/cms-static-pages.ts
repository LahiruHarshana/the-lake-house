import type { CmsSectionInput } from "@/features/cms/sections";
import { propertyProfile } from "@/content/property";

export type CmsStaticPageDefinition = {
  title: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  draftSections: CmsSectionInput[];
  /** Policy pages stay draft until owner explicitly publishes. */
  startAsDraft: boolean;
};

export const CMS_STATIC_PAGES: CmsStaticPageDefinition[] = [
  {
    title: "About",
    slug: "about",
    seoTitle: "About The Lake House Koggala",
    seoDescription: propertyProfile.summary,
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "INTRODUCTION",
        visible: true,
        eyebrow: "About",
        heading: "Inspired by nature.",
        description: propertyProfile.summary,
      },
      {
        key: "architecture",
        type: "EDITORIAL_SPLIT",
        visible: true,
        eyebrow: "Architecture",
        heading: "Built for the climate",
        description:
          "The current website describes local materials, natural ventilation, ceiling fans, and solar power. It does not describe air conditioning.",
      },
    ],
  },
  {
    title: "Rooms introduction",
    slug: "rooms",
    seoTitle: "Stay at The Lake House Koggala",
    seoDescription: propertyProfile.positioning,
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "INTRODUCTION",
        visible: true,
        eyebrow: "Stay",
        heading: "Beautiful spaces. Peaceful moments.",
        description: propertyProfile.support,
        primaryCta: { label: "Book your stay", href: "/booking" },
      },
    ],
  },
  {
    title: "Experiences introduction",
    slug: "experiences-intro",
    seoTitle: "Experiences",
    seoDescription: "On-property experiences and nearby sights around Koggala.",
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "INTRODUCTION",
        visible: true,
        eyebrow: "Beyond your stay",
        heading: "Discover more, at your own pace.",
        description: "Only experiences described by the villa are presented as part of a stay.",
      },
    ],
  },
  {
    title: "Dining introduction",
    slug: "dining-intro",
    seoTitle: "Dining at The Lake House",
    seoDescription: "Meals prepared from guest requests using fresh local produce.",
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "INTRODUCTION",
        visible: true,
        eyebrow: "Dining",
        heading: "Moments to savour.",
        description:
          "The chef cooks from guest requests each morning, using fresh local produce. Meals are charged at the cost of the ingredients.",
      },
    ],
  },
  {
    title: "Gallery introduction",
    slug: "gallery-intro",
    seoTitle: "Gallery",
    seoDescription: "Photographs of The Lake House Koggala.",
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "INTRODUCTION",
        visible: true,
        eyebrow: "A closer look",
        heading: "Discover The Lake House.",
        description: "Approved property photographs from verified sources.",
      },
    ],
  },
  {
    title: "Contact",
    slug: "contact",
    seoTitle: "Contact The Lake House Koggala",
    seoDescription: `Contact ${propertyProfile.email}`,
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "INTRODUCTION",
        visible: true,
        eyebrow: "Contact",
        heading: "We reply personally.",
        description: `Email ${propertyProfile.email} or call ${propertyProfile.phones[0]?.display}.`,
        primaryCta: { label: "Send an enquiry", href: "/contact#enquiry" },
      },
    ],
  },
  {
    title: "Booking introduction",
    slug: "booking",
    seoTitle: "Book your stay",
    seoDescription: "Submit a booking request for review by the villa team.",
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "INTRODUCTION",
        visible: true,
        eyebrow: "Booking",
        heading: "Request a stay.",
        description: "A booking request is reviewed by the villa team and does not confirm a reservation until you hear back.",
        primaryCta: { label: "Continue to request form", href: "/booking#request" },
      },
    ],
  },
  {
    title: "Privacy Policy",
    slug: "privacy-policy",
    seoTitle: "Privacy policy",
    seoDescription: "How enquiry information is stored and used.",
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "TEXT_CONTENT",
        visible: true,
        eyebrow: "Privacy",
        heading: "What this website stores.",
        description:
          "The existing policy, effective 30 November 2024, says the villa collects name, telephone number, and email to reply to enquiries and meet legal duties, and that it does not sell that information.",
      },
    ],
  },
  {
    title: "Terms and Conditions",
    slug: "terms-and-conditions",
    seoTitle: "Terms and conditions",
    seoDescription: "Website terms for The Lake House Koggala.",
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "TEXT_CONTENT",
        visible: true,
        eyebrow: "Terms",
        heading: "Website terms.",
        description: "Use this website to enquire about stays. Published rates and availability may require confirmation by the villa team.",
      },
    ],
  },
  {
    title: "Cancellation Policy",
    slug: "cancellation-policy",
    seoTitle: "Cancellation policy",
    seoDescription: "Cancellation guidance for booking requests.",
    startAsDraft: true,
    draftSections: [
      {
        key: "hero",
        type: "TEXT_CONTENT",
        visible: true,
        eyebrow: "Cancellation",
        heading: "Cancellation guidance.",
        description: "Confirmed cancellation rules are agreed directly with the villa team when a stay is confirmed.",
      },
    ],
  },
];