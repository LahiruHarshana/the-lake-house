# Public website

| Path | Phase 01 behaviour |
| --- | --- |
| `/` | Cinematic scroll-driven hero (protected), then Phase 02 sections: welcome, stay rail, photographic showcase, story, experiences, dining, amenities, gallery preview, location, booking invitation. Reviews render only when approved records exist. Newsletter is omitted |
| `/about` | Architecture, how a stay is offered, Gina Jennings and Ranga Koralage |
| `/rooms` and `/rooms/[slug]` | Official room names, or published database room types when those exist |
| `/experiences` | Arrangements the villa describes, plus a note that nearby sights are not operated by the house |
| `/dining` | Ingredient-cost dining. No invented packages |
| `/gallery` | Filters, lightbox, keyboard arrows and Escape |
| `/booking` | Request form. Copy states that a request does not reserve the villa |
| `/contact` | Phones, email, map search link, enquiry form |
| `/faq`, policies | Only sentences grounded in the current site |
| `/blog`, `/offers` | Empty states |

Navigation is Home, About, Stay, Experiences, Dining, Gallery, Contact, plus Book Your Stay. The header uses a transparent state over the cinematic hero, then the ivory scrolled bar. The mobile dialog traps focus and closes on Escape. The footer is a forest-green premium layout with room links and policies.

Old paths redirect as listed in `URL_MIGRATION_MAP.md`.

Indexing is off until `SITE_INDEXING_ENABLED=true`. Robots then disallow `/admin` and `/api`. The sitemap omits admin, API, and unpublished content. Lodging structured data includes the name, email, Sri Lanka phone, and privacy-policy address. It has no rating and no price.
