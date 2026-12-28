# Existing website audit

Audited on 16 December 2026 with a browser session against `https://thelakehousekoggala.com/`. Direct `curl` requests received HTTP 403, so page text and image URLs were taken from the rendered site. The repository was empty before this phase.

## Identity

- Brand: The Lake House Koggala
- Title: The Lake House Koggala - Villa Stay by Koggala Lake
- Meta description: A villa by the lake in Koggala, Sri Lanka
- Open Graph image path: `/assets/images/Gallery/villa-front-view-2.jpg`
- Logo: `https://thelakehousekoggala.com/logo-white.webp` (alt: Lake House Logo)
- Copyright line on the current site: © 2024 The Lake House Koggala

## Pages found

| URL | What it contains |
| --- | --- |
| `/` | About-style introduction, sustainability, rooms summary, gallery teaser, booking request, contact |
| `/about` | Linked from the footer. The header “About us” item points at `/` |
| `/villa` | Villa description and named rooms |
| `/dining` | Chef and ingredient-cost dining |
| `/things-to-do` | On-property arrangements and nearby activities |
| `/places-to-visit` | Regional places, with inconsistent travel times |
| `/gallery` | Filterable image grid |
| `/rates` | Payment terms. No numeric rate table was present in the rendered text |
| `/contact` | Location introduction and the shared contact details |
| `/team` | Gina Jennings and Ranga Koralage |
| `/privacy` | Privacy policy, effective 30 November 2024 |

No `sitemap.xml` or `robots.txt` body could be retrieved (403 via HTTP client).

## Property facts published on the site

- Constructed in 2010 and designed by a British architect.
- Location: Koggala Lake, Habaraduwa, near the sea and Galle.
- Postal address, from the privacy policy: The Lake House, Temple Road, Duwa Malalagama, Habaraduwa, Galle, Sri Lanka.
- Materials, natural ventilation, and solar power are described as environmental choices.
- Homepage: four double bedrooms with en-suite bathrooms, three with outdoor showers, plus an additional twin room on request. Guests may rent the whole estate or individual rooms.
- Villa page: five named rooms, and also the sentence “a further twin room is available on request.”
- Named rooms: Lake View Room (Indoor Shower), Lake View Room (Outdoor Shower), Courtyard Room (Indoor shower), Courtyard Room (Outdoor shower), Twin Room.
- Amenities and activities named on the site: swimming pool, ceiling fans, open sitting and dining with lake views, private garden, massage room, table tennis, bartender (BYO alcohol), dining charged at ingredient cost, private jetty boat rides, and a described team of six.
- Check-in normally 3 pm. Check-out 11 am.
- Deposit: 50% by bank transfer to confirm, guest pays bank charges, balance one month before arrival. Christmas and New Year require full payment two months ahead, refunded only if the stay can be re-let.
- Phones: +94 776 197 728 (Sri Lanka), +44 7710 634 540 (United Kingdom).
- Email: ginajennings10@gmail.com.

## What was not on the official site

No numeric nightly rates, no guest-capacity figure for the whole house, no review widgets, no awards, and no complete house-rules document. Social icons point at generic `https://facebook.com/` and `https://instagram.com/`. The rendered homepage also linked a specific Facebook people page and `https://www.instagram.com/thelakehousekoggalasrilanka/`.

## Provisional third-party notes

An Airbnb listing and villa-rental directories describe five bedrooms, six beds, five bathrooms, ten guests, and a pool. Some directories publish USD seasonal rates and travel claims. Those figures are not treated as official and are not shown on the new site. See `CONTENT_VERIFICATION.md`.
