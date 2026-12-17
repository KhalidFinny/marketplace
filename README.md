# Marketplace

A full-stack buy-and-sell marketplace where people can post items with photos, browse and search listings, and message sellers directly. Built with Next.js 16, React 19, Tailwind CSS v4, Supabase, and Brevo.

## Features

- Create listings with up to 8 photos, title, category, price, seller email, and description.
- Browse a responsive grid with category icons, quick-search keywords, debounced suggestions, and automatic search.
- Filter by price range and location, and sort by newest or price.
- Open a listing to view its photo carousel, description, location map, seller information, and listed time.
- Message sellers from a dialog without requiring a buyer email. Messages are stored in Supabase and sent to the seller by email.
- Validate forms in the browser and enforce access rules, data constraints, and storage limits in Supabase.
- Responsive layouts, keyboard focus states, loading skeletons, empty states, and error pages.

## Tech stack

- [Next.js 16](https://nextjs.org) App Router and React 19
- TypeScript in strict mode
- Tailwind CSS v4
- Radix UI primitives with shared components
- [Supabase](https://supabase.com) Postgres, Row Level Security, RPC, and Storage
- [Brevo](https://www.brevo.com) for seller notification emails
- Bun and Biome for package management, linting, and formatting

## Getting started

Prerequisites: Node.js 20.9+ and [Bun](https://bun.sh).

```bash
bun install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
bun run dev
```

Open http://localhost:3000.

### Environment variables

| Variable                        | Required   | Description                                  |
| ------------------------------- | ---------- | -------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Yes        | Supabase project URL                         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes        | Supabase publishable/anon key                |
| `NEXT_PUBLIC_SITE_URL`          | No         | Canonical site URL for metadata              |
| `BREVO_API_KEY`                 | No         | Brevo API key for seller notification emails |
| `EMAIL_FROM`                    | With Brevo | Verified Brevo sender address                |
| `EMAIL_FROM_NAME`               | No         | Sender display name; defaults to Marketplace |

Only the publishable/anon Supabase key belongs in the browser. Keep `.env.local`, service role keys, Brevo keys, and access tokens out of version control.

### Database setup

Create a Supabase project, then apply the SQL files in `supabase/migrations/` in numerical order using the Supabase SQL editor or CLI. The migrations create:

- `listings` and `messages` tables with validation constraints and indexes.
- Row Level Security policies and column grants for anonymous access.
- `browse_listings` and `listing_locations` RPCs for filtering and search.
- The public `listing-images` Storage bucket with JPEG-only upload rules.
- Seed listings and local gallery images for trying the app immediately.

The app uses the publishable/anon key with RLS and database constraints enforcing what anonymous visitors can read and write. Never add a service role key or secret key to the client app.

## How it works

- `listings` stores the cover image in `image_url` and up to 7 additional validated gallery URLs in `image_urls`.
- `browse_listings` handles category, keyword, price, location, and sort filters. Search wildcards are escaped and queries are capped at 100 characters.
- Anonymous visitors can insert listings only with public columns and can insert messages only when the seller email matches the listing.
- Browser uploads accept JPEG, PNG, or WebP up to 10 MB, resize to JPEG, and upload to UUID `.jpg` paths in Storage.
- `/api/messages` validates the message, saves it to Supabase, and emails the listing's `seller_email` through Brevo. Without Brevo configuration, messages still save and email is skipped.

## Project structure

```text
src/
  app/
    layout.tsx              Root layout, metadata, header
    (browse)/page.tsx       Home: browse, filters, search
    (browse)/loading.tsx    Home loading skeleton
    error.tsx               Route error boundary
    not-found.tsx           Not-found page
    create/page.tsx         Create listing page
    listing/[id]/page.tsx   Listing detail page
    api/messages/route.ts   Save message and send notification email
    api/search/suggestions/route.ts  Keyword suggestions
  features/marketplace/
    lib/                    Categories, validation, Supabase queries, upload, email
    hooks/                  Create-listing and message-seller form state
    components/
      layout/               Header
      browse/               Category navigation, search, filters, listing cards
      create/               Listing form, photo upload, preview
      detail/               Gallery, location map, message dialog
  shared/
    components/ui/          Button, Input, Textarea, Select, Skeleton
    lib/                    Supabase client, database types, formatters, validation
  styles/globals.css        Tailwind theme tokens
supabase/migrations/        SQL migrations
public/mockup/listings/     Seed listing photos
```

## Scripts

| Command             | Description                     |
| ------------------- | ------------------------------- |
| `bun run dev`       | Start the development server    |
| `bun run build`     | Create a production build       |
| `bun run start`     | Run the production server       |
| `bun run lint`      | Run Biome checks                |
| `bun run format`    | Format files with Biome         |
| `bun run typecheck` | Run TypeScript without emitting |

## Deployment

1. Push the repository to your Git host.
2. Import it into Vercel or your Next.js host.
3. Add the required environment variables.
4. Deploy. No build configuration changes are required.

For email notifications, verify the sender in Brevo and authorize your production server's outbound IP if required.

## Security notes

This project intentionally has no login or CAPTCHA so visitors can use it without an account. Anyone can create a listing, upload a photo, or send a message, and there is no per-person rate limit. Database grants, RLS, constraints, and storage policies limit what anonymous clients can do, but add authentication and abuse protection before using the project for real traffic.

## Contributing

Contributions are welcome. Open an issue to discuss a change, keep pull requests focused, and run `bun run typecheck`, `bun run lint`, and `bun run build` before submitting.

## License

MIT
