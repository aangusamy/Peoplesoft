# PeopleSoft AI Studio — website

Next.js 14 (App Router) + Tailwind CSS.

## Run it locally

```bash
npm install        # first time only
npm run dev        # then open http://localhost:3000
```

Changes to any file reload in the browser automatically.

## Where things are

| What | File |
| --- | --- |
| All product text, features, facts, roadmap, principles | `lib/products.ts` |
| Demo videos (list per product) | `videos:` inside each product in `lib/products.ts` |
| Video files | `public/videos/` (served at `/videos/...`) |
| Home page sections | `app/page.tsx` → `components/*.tsx` |
| Product pages (`/products/pscode` etc.) | `app/products/[id]/page.tsx` |
| Colours | `tailwind.config.ts` |
| Contact details (email, phone, LinkedIn, form) | `lib/site.ts` |
| Contact page with the demo request form | `app/contact/page.tsx`, `components/ContactForm.tsx` |
| FAQ, trailer | `faqs`, `trailer` in `lib/products.ts` |
| Trailer and explainer videos (how they're made) | `video-studio/` — see its README |

## Adding a demo video

1. Copy the `.mp4` into `public/videos/` (lowercase name, no spaces, e.g. `psiq-overview.mp4`).
2. Add an entry to that product's `videos` list in `lib/products.ts`:

```ts
videos: [
  {
    id: "psiq-overview",
    title: "PSiQ overview",
    description: "One sentence about what the video shows.",
    src: "/videos/psiq-overview.mp4",
    duration: "5:30",
    posterAt: 10, // second of the video used as the still image before playing
    kind: "demo", // "demo" = real recording, "explainer" = animated overview
    captions: "/videos/psiq-overview.vtt", // optional subtitles file
  },
],
```

The first video in the list appears on the product's card on the home page; all of them appear on the product's page.

## Before going live

- Fill in the contact details in `lib/site.ts`, and set up the contact form (`formspreeId`, steps in that file).
- The videos total ~330 MB. Most hosts (e.g. Vercel) won't serve files that large from the site
  itself — upload them to a video host (YouTube unlisted, Vimeo, Cloudflare Stream, or an S3/R2
  bucket) and change each `src` to the hosted URL.
