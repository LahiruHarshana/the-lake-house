export const propertyProfile = {
  name: "The Lake House Koggala",
  shortName: "The Lake House",
  tagline: "Life moves slower here.",
  support:
    "Discover a quieter side of Sri Lanka, on the shores of Koggala Lake.",
  positioning:
    "A private lakeside retreat where contemporary architecture meets the natural beauty of southern Sri Lanka.",
  summary:
    "Constructed in 2010 and designed by a British architect, The Lake House is a modern, environmentally conscious villa on Koggala Lake at Habaraduwa, close to the sea and to Galle.",
  address: {
    streetAddress: "Temple Road, Duwa Malalagama",
    locality: "Habaraduwa",
    region: "Galle",
    country: "Sri Lanka",
    countryCode: "LK",
  },
  phones: [
    { label: "Sri Lanka", display: "+94 776 197 728", href: "tel:+94776197728" },
    { label: "United Kingdom", display: "+44 7710 634 540", href: "tel:+447710634540" },
  ],
  email: "info@thelakehousekoggala.com",
  social: [
    {
      label: "Instagram",
      href: "https://www.instagram.com/thelakehousekoggalasrilanka/",
    },
    {
      label: "Facebook",
      href: "https://web.facebook.com/people/The-Lake-House-Koggala/61567020746766",
    },
  ],
  mapHref:
    "https://www.google.com/maps/search/?api=1&query=The+Lake+House+Temple+Road+Duwa+Malalagama+Habaraduwa+Galle",
  checkIn: "15:00",
  checkOut: "11:00",
  builtYear: 2010,
  source: "https://thelakehousekoggala.com/",
} as const;

export type PublicRoom = {
  slug: string;
  name: string;
  summary: string;
  description: string;
  bedConfiguration: string;
  bathroom: string;
  viewType: string;
  facilities: string[];
  source: "official-website";
};

export const officialRooms: PublicRoom[] = [
  {
    slug: "lake-view-room-indoor-shower",
    name: "Lake View Room (Indoor Shower)",
    summary: "A lake-facing double room with an indoor en-suite shower.",
    description:
      "Named on the official villa page as a lake view room with an indoor shower. The homepage describes the double bedrooms as en-suite. A confirmed photograph of this specific room has not yet been assigned.",
    bedConfiguration: "Double bedroom",
    bathroom: "En-suite indoor shower",
    viewType: "Lake view",
    facilities: ["En-suite bathroom", "Ceiling fan"],
    source: "official-website",
  },
  {
    slug: "lake-view-room-outdoor-shower",
    name: "Lake View Room (Outdoor Shower)",
    summary: "A lake-facing double room with an outdoor en-suite shower.",
    description:
      "Named on the official villa page. The homepage says three of the double bedrooms have outdoor showers. A confirmed photograph of this specific room has not yet been assigned.",
    bedConfiguration: "Double bedroom",
    bathroom: "En-suite outdoor shower",
    viewType: "Lake view",
    facilities: ["En-suite bathroom", "Outdoor shower", "Ceiling fan"],
    source: "official-website",
  },
  {
    slug: "courtyard-room-indoor-shower",
    name: "Courtyard Room (Indoor Shower)",
    summary: "A courtyard double room with an indoor en-suite shower.",
    description:
      "Named on the official villa page as a courtyard room with an indoor shower. The villa page also describes bedrooms with lake views or private garden courtyards.",
    bedConfiguration: "Double bedroom",
    bathroom: "En-suite indoor shower",
    viewType: "Courtyard",
    facilities: ["En-suite bathroom", "Ceiling fan"],
    source: "official-website",
  },
  {
    slug: "courtyard-room-outdoor-shower",
    name: "Courtyard Room (Outdoor Shower)",
    summary: "A courtyard double room with an outdoor en-suite shower.",
    description:
      "Named on the official villa page as a courtyard room with an outdoor shower. Per-room guest counts and nightly rates are not published.",
    bedConfiguration: "Double bedroom",
    bathroom: "En-suite outdoor shower",
    viewType: "Courtyard",
    facilities: ["En-suite bathroom", "Outdoor shower", "Ceiling fan"],
    source: "official-website",
  },
  {
    slug: "twin-room",
    name: "Twin Room",
    summary: "A twin room listed by the villa, also described as available on request.",
    description:
      "The villa page lists a Twin Room. The homepage says an additional twin room is available on request. Treat availability as unconfirmed until the owner distinguishes listed inventory from on-request space.",
    bedConfiguration: "Twin room",
    bathroom: "Listed with the villa bedrooms. Bathroom detail was not published separately.",
    viewType: "Not published",
    facilities: ["Ceiling fan"],
    source: "official-website",
  },
];

const mediaBase = "https://thelakehousekoggala.com/assets";

export type PropertyPhotograph = {
  src: string;
  alt: string;
  caption: string;
  category: "Villa" | "Pool" | "Rooms" | "Garden";
};

export const propertyPhotographs: PropertyPhotograph[] = [
  {
    src: `${mediaBase}/pool-view-with-garden-and-villa-aeydxgEV.webp`,
    alt: "The villa and garden seen across the swimming pool at The Lake House Koggala",
    caption: "Pool, garden, and villa",
    category: "Pool",
  },
  {
    src: `${mediaBase}/the-lake-house-entrance-Cf4ismQ4.webp`,
    alt: "Entrance to The Lake House Koggala",
    caption: "Arrival",
    category: "Villa",
  },
  {
    src: `${mediaBase}/villa-with-sunbeams-view-BLjaBlSB.webp`,
    alt: "Sunlit view of the villa at The Lake House Koggala",
    caption: "The villa in the light",
    category: "Villa",
  },
  {
    src: `${mediaBase}/center-villa-tree-Cpb5RBvp.webp`,
    alt: "Tree at the centre of the villa courtyard",
    caption: "Courtyard tree",
    category: "Garden",
  },
  {
    src: `${mediaBase}/pool-view-with-drinks-area-PSzikzUz.webp`,
    alt: "Pool and drinks area at The Lake House Koggala",
    caption: "Pool and drinks area",
    category: "Pool",
  },
  {
    src: `${mediaBase}/side-view-of-pool-CBSSw4IY.webp`,
    alt: "Side view of the swimming pool",
    caption: "The pool",
    category: "Pool",
  },
  {
    src: `${mediaBase}/room-front-view-Be2jknVt.webp`,
    alt: "Room front published by The Lake House. The specific bedroom is not identified.",
    caption: "Room front",
    category: "Rooms",
  },
  {
    src: `${mediaBase}/tree-centre-of-the-villa-IdV5xu7q.webp`,
    alt: "Tree at the centre of the villa",
    caption: "Inside the court",
    category: "Garden",
  },
  {
    src: `${mediaBase}/centre-villa-tree-dry-lDe3iPGZ.webp`,
    alt: "Courtyard tree in drier light",
    caption: "Courtyard",
    category: "Garden",
  },
  {
    src: `${mediaBase}/pt-view-2-DqCxrqMj.webp`,
    alt: "View across the property at The Lake House Koggala",
    caption: "Across the property",
    category: "Villa",
  },
  {
    src: `${mediaBase}/pt-doorview-Cb21d4Uf.webp`,
    alt: "Doorway view at The Lake House Koggala",
    caption: "Doorway",
    category: "Villa",
  },
  {
    src: `${mediaBase}/pt-sitting-chairs-C160M1ll.webp`,
    alt: "Sitting chairs at The Lake House Koggala",
    caption: "Places to sit",
    category: "Garden",
  },
  {
    src: `${mediaBase}/pt-tennis-table-DRPNpIah.webp`,
    alt: "Table tennis at The Lake House Koggala",
    caption: "Table tennis",
    category: "Garden",
  },
  {
    src: `${mediaBase}/pt-villa-side-CYk2h_TT.webp`,
    alt: "Side of the villa",
    caption: "Villa side",
    category: "Villa",
  },
  {
    src: `${mediaBase}/pt-flower-red-RvNg8aVs.webp`,
    alt: "Red flower in the villa garden",
    caption: "Garden detail",
    category: "Garden",
  },
  {
    src: `${mediaBase}/pt-craft-B0_15VIx.webp`,
    alt: "Craft detail photographed at The Lake House",
    caption: "Detail",
    category: "Villa",
  },
  {
    src: "/images/local/dsc00903.webp",
    alt: "White-walled entrance and veranda of The Lake House Koggala framed by tropical trees",
    caption: "Arrival at the villa",
    category: "Villa",
  },
  {
    src: "/images/local/dsc00831.webp",
    alt: "Central frangipani courtyard and water urn at The Lake House Koggala",
    caption: "Central courtyard",
    category: "Garden",
  },
  {
    src: "/images/local/dsc00830.webp",
    alt: "Frangipani trees and open veranda inside the courtyard at The Lake House Koggala",
    caption: "Frangipani courtyard",
    category: "Garden",
  },
  {
    src: "/images/local/dsc00862.webp",
    alt: "The two-storey villa facade and swimming pool seen from the lakeside lawn",
    caption: "The villa and pool",
    category: "Villa",
  },
  {
    src: "/images/local/dsc00898.webp",
    alt: "Infinity swimming pool overlooking Koggala Lake and tropical trees",
    caption: "Infinity pool and lake",
    category: "Pool",
  },
  {
    src: "/images/local/dsc00856.webp",
    alt: "Private tiled-roof wooden jetty on the shore of Koggala Lake",
    caption: "Private lakefront jetty",
    category: "Garden",
  },
  {
    src: "/images/local/dsc00852.webp",
    alt: "Boat cruising along the lush green shoreline of Koggala Lake",
    caption: "Boat on Koggala Lake",
    category: "Garden",
  },
];

export const localPhotographs = {
  entrance: propertyPhotographs[16]!,
  courtyard: propertyPhotographs[17]!,
  courtyardLight: propertyPhotographs[18]!,
  villaPool: propertyPhotographs[19]!,
  poolLake: propertyPhotographs[20]!,
  jetty: propertyPhotographs[21]!,
  lakeBoat: propertyPhotographs[22]!,
} as const;

export const propertyHighlights = [
  { value: "2010", label: "Designed and built" },
  { value: "Lake", label: "On Koggala Lake" },
  { value: "Pool", label: "Private swimming pool" },
  { value: "Villa", label: "Whole house or by the room" },
] as const;

export const amenities = [
  { name: "Private swimming pool", detail: "Listed among the villa activities on the official site." },
  { name: "Koggala Lake", detail: "The house stands on the lake at Habaraduwa, with a private jetty described for boat rides." },
  { name: "Open sitting and dining", detail: "Open-plan living with views over the lake." },
  { name: "Ceiling fans", detail: "Ceiling fans in every room, with natural ventilation rather than a published air-conditioning system." },
  { name: "Outdoor showers", detail: "Three of the double bedrooms are described as having outdoor showers." },
  { name: "Private garden", detail: "A private garden is part of the published stay." },
  { name: "Massage room", detail: "A dedicated massage room, with treatments on request." },
  { name: "Table tennis", detail: "Table tennis is listed with the villa activities." },
  { name: "Kitchen dining at cost", detail: "The chef prepares food charged at the cost of ingredients, not a hotel menu price." },
  { name: "Solar power and local materials", detail: "The house describes local materials, natural ventilation, and solar power as part of its environmental design." },
] as const;

export const onPropertyExperiences = [
  {
    title: "A boat from the jetty",
    text: "The villa describes boat rides from its private jetty on Koggala Lake, arranged with the team.",
    image: localPhotographs.lakeBoat,
  },
  {
    title: "Quiet hours by the pool",
    text: "Yoga by the pool and poolside massage can be arranged. They are personalised services, not a published daily schedule.",
    image: localPhotographs.poolLake,
  },
  {
    title: "Supper at ingredient cost",
    text: "Guests tell the chef each morning. Meals use fresh local produce and are charged at the cost of the ingredients.",
    image: localPhotographs.villaPool,
  },
] as const;

export const nearbyNotes = [
  "Galle Fort, Habaraduwa Beach, stilt fishermen, the Martin Wickramasinghe Museum, and surfing beaches are described on the current website as nearby.",
  "Travel times published on that site are kept in the content inventory for review. They are not repeated here as guaranteed transfers.",
] as const;

export const team = [
  {
    name: "Gina Jennings",
    role: "Owner",
    quote:
      "Welcome to The Lake House, our private villa on Koggala Lake near Galle. We have designed, built and loved this place for 12 years now and are delighted to share the joy of it with you.",
  },
  {
    name: "Ranga Koralage",
    role: "Manager",
    quote:
      "I love The Lake House and just want everyone who visits Sri Lanka and our house to have a wonderful time.",
  },
] as const;

export const policies = {
  deposit:
    "The current website says 50% of the total is due by bank transfer to confirm a reservation, with bank charges paid by the guest. The balance is due no later than one calendar month before the first night. During Christmas and New Year, payment in full is required two months before the first night and is refunded only where the accommodation can be re-let.",
  arrival:
    "Check-in is normally 3 pm and check-out is 11 am. The website says different arrangements can be made when other bookings allow.",
  food: "Food and drinks at the house are charged at the cost of the ingredients.",
  bookingMode:
    "Online booking on this site is a request. Nothing is reserved until the property confirms it. Whole-villa and individual-room commercial modes stay configurable and are not treated as instant booking.",
} as const;

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/rooms", label: "Stay" },
  { href: "/experiences", label: "Experiences" },
  { href: "/dining", label: "Dining" },
  { href: "/gallery", label: "Gallery" },
  { href: "/offers", label: "Offers" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact" },
] as const;
