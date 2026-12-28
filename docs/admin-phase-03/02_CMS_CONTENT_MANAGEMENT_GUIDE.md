# CMS Content Management Guide

## Pages (`/admin/website/pages`)
- **Home (`home`):** Edit `hero` marketing copy, emphasized italic word (`emphasis`), CTAs, poster image (`mediaId`), and the 6 chapter labels/headings (`items` keyed by `lake`, `approach`, `garden`, `entrance`, `room`, `courtyard`). Video files, duration, seeking, and scroll timing remain developer-controlled. Edit `welcome`, `showcase`, `story`, and `location` media and copy similarly.
- **About (`about`):** Manage `hero` (with facts in `items`), `story`, `journey` (milestones in `items`), `cinematic` (image), `discovery` (sticky chapters in `items`), `people` (team members in `items`), `philosophy` (principles in `items`), and `location`.
- **FAQ (`faq`):** Manage `hero` and `faq` section `items` (`title` = question, `description` = answer, `visible`, up/down order).
- **Policies (`privacy-policy`, `terms-and-conditions`, `cancellation-policy`):** Manage `hero` and optional `clauses` `items`. Unpublishing hides the page rather than showing fallback policy copy.

## Journal (`/admin/blog`)
- Create drafts, pick cover/SEO images from the Media Library, preview drafts at `/admin/blog/[id]/preview`, and publish or unpublish.
- Plain-text and structured blocks are sanitized; raw HTML scripts and unsafe URLs are stripped or rejected.

## Offers (`/admin/offers`)
- Create seasonal offers with `startsOn` and `endsOn` dates (`YYYY-MM-DD` in `Asia/Colombo`, `endsOn` inclusive).
- Only `PUBLISHED` offers within their active date window render on `/offers`.
