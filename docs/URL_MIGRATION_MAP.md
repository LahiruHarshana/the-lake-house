# URL migration map

Redirects are implemented in `next.config.ts`.

| Current URL | New URL | Redirect |
| --- | --- | --- |
| `/` | `/` | Same |
| `/about` | `/about` | Same |
| `/villa` | `/rooms` | Permanent |
| `/things-to-do` | `/experiences` | Permanent |
| `/places-to-visit` | `/experiences` | Temporary, until nearby copy is approved |
| `/gallery` | `/gallery` | Same |
| `/dining` | `/dining` | Same |
| `/rates` | `/booking` | Temporary, because numeric rates were not published |
| `/contact` | `/contact` | Same |
| `/team` | `/about` | Permanent, team section is `#team` |
| `/privacy` | `/privacy-policy` | Permanent |

New URLs without a predecessor: `/rooms/[slug]`, `/faq`, `/terms-and-conditions`, `/cancellation-policy`, `/blog`, `/offers`, `/admin`.

`/blog` and `/offers` explain that nothing is published. They are excluded from the sitemap while indexing is off, and they are not linked as if a story or a package exists.
