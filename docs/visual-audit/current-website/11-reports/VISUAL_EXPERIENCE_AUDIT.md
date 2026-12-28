# Visual experience audit

Capture-only review of the current public website before redesign. Evidence filenames are relative to `docs/visual-audit/current-website/`.

The cinematic hero is the strongest part of the current site. After the film ends, the homepage becomes a sequence of conventional hospitality blocks. The redesign brief should treat that change of register as the main problem.

## What already works

- The drone film is a continuous 74.8s move from lake to shore to rooms to veranda. Scroll progress and `currentTime` stayed locked at every 5% sample. See `03-hero-scroll-sequence/hero-scroll-metadata.json` and `10-contact-sheets/03-HERO-DESKTOP-STORYBOARD.jpg`.
- Hero type sits in the lower third, which leaves sky, water, and ceiling planes available. See `08-video-frames/` and `10-contact-sheets/05-ORIGINAL-VIDEO-STORYBOARD.jpg`.
- Reverse scrolling returns the film to the matching frame. See `03-hero-scroll-sequence/transitions/desktop-reverse-050.png`.
- The forest nav pill is distinctive and readable on the opening lake frame. See `01-homepage-desktop/03-hero-initial.png`.

## Sections that feel static

- Amenities are a two-column text list with hairline rules and no photography. `01-homepage-desktop/12-amenities.png`
- Room cards are text inventories. No room photograph, rate, or occupancy is shown. `01-homepage-desktop/08-room-cards.png`
- Offers and Journal are empty holding pages. `04-public-pages-desktop/offers/01-initial.png`, `04-public-pages-desktop/blog/01-initial.png`
- Policy pages are a heading, one paragraph, then the footer. `04-public-pages-desktop/privacy-policy/01-initial.png`
- Contact and booking are functional forms on ivory, with no property atmosphere around the task. `04-public-pages-desktop/contact/01-initial.png`, `04-public-pages-desktop/booking/01-initial.png`

## Repetitive layouts

- About, dining, story, and several inner pages reuse the same split: heading left, rounded photograph right. `01-homepage-desktop/10-property-story.png`, `04-public-pages-desktop/about/01-initial.png`, `04-public-pages-desktop/dining/01-initial.png`
- The pool photograph is reused on rooms, experiences, gallery, and the booking CTA. `04-public-pages-desktop/rooms/01-initial.png`, `01-homepage-desktop/11-experiences.png`, `01-homepage-desktop/15-booking-cta.png`
- All five room detail pages use the same bedroom photograph. `10-contact-sheets/07-ROOMS-AND-GALLERY.jpg`
- Highlight tiles, amenity rows, and FAQ cards share the same white rounded rectangle language. `01-homepage-desktop/06-property-highlights.png`, `04-public-pages-desktop/faq/01-initial.png`

## Empty space and weak hierarchy

- Welcome places a short paragraph on the far right with a large unused field between it and the heading. `01-homepage-desktop/05-welcome-section.png`
- Photography / showcase leaves a tall empty column beside a single image. `01-homepage-desktop/09-photography-section.png`
- Dining on desktop can collapse to heading + copy if the supporting photograph has not painted. `01-homepage-desktop/11b-dining.png`
- Inner page intros use a large headline, then a long operational paragraph, then empty ivory. `04-public-pages-desktop/booking/01-initial.png`

## Generic or template-like elements

- Four statistic tiles (2010 / Lake / Pool / Villa) read as a standard hospitality feature row. `01-homepage-desktop/06-property-highlights.png`
- Room rail cards are numbered text panels with outline buttons. `01-homepage-desktop/08-room-cards.png`
- The booking invite is a darkened stock photograph with two pills. `01-homepage-desktop/15-booking-cta.png`
- Footer is a conventional four-column forest block. `01-homepage-desktop/16-footer.png`

## Underused photography

- The hero film contains lake, garden, pool, bedroom, sitting room, and veranda. After the hero, the homepage barely uses those frames. `10-contact-sheets/05-ORIGINAL-VIDEO-STORYBOARD.jpg`
- Room merchandising never shows the rooms. `04-public-pages-desktop/room-lake-view-room-indoor-shower/01-initial.png`
- Gallery has real photographs, but the first desktop viewport showed unloaded tiles and alt text. `04-public-pages-desktop/gallery/01-initial.png`
- Gallery full page still showed several unloaded tiles during capture. `04-public-pages-desktop/gallery/02-full.png`
- Location uses a sunset pavilion photograph rather than a map or arrival sequence. `01-homepage-desktop/14-location.png`

## Weak transitions and abrupt scrolling

- The hero ends on the veranda invitation, then the next paint is a standard ivory welcome block. There is no shared image, colour, or type bridge. `03-hero-scroll-sequence/transitions/desktop-hero-to-welcome.png`
- Homepage sections alternate ivory and white with similar heading + paragraph + outline button. The scroll feels like stacked brochures after a film. `01-homepage-desktop/scroll-strip/`
- Reveal animation is a uniform 0.8s fade-up. It does not follow the film’s pace.
- Full-page screenshots are unreliable because the hero stage is sticky. Use the overlapping strips in `01-homepage-desktop/scroll-strip/` and `02-homepage-mobile/`.

## Disconnected sections

- Hero copy is cinematic and short. The rest of the site often explains what the official website does not publish. That operational voice breaks the stay fantasy. `01-homepage-desktop/08-room-cards.png`, `04-public-pages-desktop/gallery/01-initial.png`
- Experiences promise boat rides and pool hours, then immediately qualify that they are arranged, not scheduled. `01-homepage-desktop/11-experiences.png`
- Booking asks for dates while stating that nothing is reserved and no rates exist. `04-public-pages-desktop/booking/01-initial.png`

## Typography inconsistencies

- Hero headings are Cormorant Garamond at ~85px. Homepage H2s switch to Manrope at ~52px. The change is abrupt after the film. `01-homepage-desktop/03-hero-initial.png`, `01-homepage-desktop/05-welcome-section.png`
- Inner pages use Manrope headlines, so only the homepage opening feels editorial. `04-public-pages-desktop/about/01-initial.png`
- Eyebrows are consistent, but body copy often carries CMS or verification language rather than guest language.

## Missed storytelling opportunities

- Arrival could continue from jetty / garden into welcome. The current welcome photograph is an interior crop, not the lake approach. `01-homepage-desktop/05-welcome-section.png`
- Discovery stage already shows garden and rooms; the stay section then ignores those images. `03-hero-scroll-sequence/desktop/hero-desktop-040.png`, `01-homepage-desktop/07-room-section.png`
- Invitation stage ends on dining and courtyard; the dining section does not pick up that frame. `03-hero-scroll-sequence/desktop/hero-desktop-100.png`, `01-homepage-desktop/11b-dining.png`
- No guest notes appeared on the captured homepage. The reviews block is omitted when none are approved.

## Mobile experience

- Hero still works at 393×852, with stacked CTAs and a large lower-third title. `02-homepage-mobile/04-hero-initial.png`
- Mobile track is shorter (220svh, 1022px of scroll), so the same 75s film is scrubbed faster than desktop. `03-hero-scroll-sequence/hero-scroll-metadata.json`
- Room rail shows one text card and a clipped neighbour. `02-homepage-mobile/08-room-cards.png`
- Open menu: the active Home row renders as a dark pill whose label is difficult to read against the hero. `06-navigation-interactions/21-mobile-menu-open.png`
- Book Your Stay is absent from the closed mobile header. `02-homepage-mobile/01-homepage-initial.png`
- 375×812 and 430×932 keep the same structure; differences are scale, not a distinct layout. `02-homepage-mobile/375/`, `02-homepage-mobile/430/`

## Navigation weaknesses

- Desktop hover on Stay is a slight colour lift only. `06-navigation-interactions/02-desktop-navigation-hover.png`
- Header wordmark stays forest green. That works on the bright lake, and weakens once the film enters darker interiors. `03-hero-scroll-sequence/desktop/hero-desktop-070.png`
- Tablet 768×1024 still uses the hamburger, with Book Your Stay visible. `07-tablet/768x1024/01-homepage.png`
- Offers and Journal are published routes but are absent from primary navigation, then appear as empty pages if discovered.

## Hero synchronisation opportunities

Safe overlay zones from the clean frames:

| Film | Visual | Safer type placement |
| --- | --- | --- |
| 0–20% | Open lake and sky | Lower third, already used |
| 30–40% | Shore and garden | Left lower third; keep centre garden readable |
| 50% | Side elevation and foliage | Avoid covering the building mass on the left |
| 60–70% | Interiors | Type competes with beds, lamps, and doorways |
| 80–100% | Veranda and dining | Lower centre works; furniture occupies the left |

Current copy changes at 22–32%, 28–38%, and 64–76%. Those cuts land near shoreline arrival, garden, and interior/veranda. Future animated type can stay in the lower third through 40%, then move to quieter wall or floor planes rather than the centre of the room.

Seeking is already tight: desktop 50% = 37.416s of 74.833s. The remaining opportunity is narrative, not timing.

## Animation and performance risks

- Desktop hero WebM is 42.6 MB; fallback MP4 is 57.5 MB. First visit pays a large media cost before the rest of the homepage.
- Scroll seeking depends on 0.5s keyframes. Fast wheel or trackpad flicks can outrun decode. `09-scroll-recordings/03-hero-desktop-scroll.webm`
- Each `Reveal` registers its own ScrollTrigger. The homepage has many of them.
- Parallax writes transform on scroll for the showcase image.
- Gallery and room lightboxes requested large images; the room lightbox capture showed an empty frame. `06-navigation-interactions/14-room-gallery-lightbox.png`
- Remote photographs are served through the Next image optimizer from the official site. Several gallery tiles were still empty in the captured first view.
- `html { scroll-behavior: smooth }` plus sticky hero plus native seeking can feel heavy on low-power devices.

## Interaction notes

- Gallery filters and lightbox work. `06-navigation-interactions/11-gallery-filter-pool.png`, `06-navigation-interactions/13-gallery-lightbox-open.png`
- Room carousel advances, but cards remain text-only. `06-navigation-interactions/07-room-carousel-next.png`
- Form focus is a simple browser outline on rounded fields. `06-navigation-interactions/16-form-focus-name.png`
- No back-to-top control exists.
- Page transitions are a short fade/slide on inner routes only.

## Capture conditions

- Production server, public GET pages only.
- Playwright library with system Chrome, because the bundled Chromium binary was not available in this environment.
- No forms were submitted. Booking engine was not activated.
- Sticky hero makes `fullPage` screenshots unreliable; overlapping viewport strips were captured as well.
