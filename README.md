# Offramp

Source-linked, billing-aware subscription cancellation navigator. Imported guide content is not represented as independently verified. No visitor accounts, financial document uploads, AI-generated guidance, or cancellation-on-behalf service.

## Development

Install dependencies with `bun install`, run `bun run dev`, and run tests with `bun run test`. TanStack Start / React / Tailwind; server logic is Worker-compatible. Guide content is source-controlled in `src/data/services.json`, accessed only through `src/lib/services.ts`.

## Evidence maintenance

- Public guide status derives from the imported editorial date; reviews expire after 90 days. The importer records no identifiable reviewers. Do not invent one.
- Links and sources are not monitored automatically. Read the official pages again before the 90 days of a guide end; the guide then shows "Needs re-review".
- To correct a guide, compare the official source and plan/billing/jurisdiction scope, record material claims and source/date in the data, then approve a reviewed Git change. Never auto-publish research.
- Requests and correction reports are posted to `/api/public/report` (same-origin only, hidden trap field, 2,000 characters). `src/lib/inbox.server.ts` hands them to the owner's Worker `site-inbox`, which allows 10 messages per visitor and 500 per site and day and deletes messages after 24 months. Settings: `INBOX_URL` in `wrangler.toml`, secret `INBOX_KEY` in the Pages project. Without them the form says that the message could not be delivered. There is no database and no admin screen in this project.
- Searches, choices and clicks are not recorded. The earlier optional counts and the "Did these instructions work?" buttons were removed with the database in January 2027.

## Recovery and rollback rehearsal

1. Retain a reviewed Git commit before editing a guide. To roll back, create a new commit restoring that known-good JSON record (do not rewrite Git history), run safety tests, preview it, then publish that version.
2. Messages are kept only in the owner's inbox; never put them in the public repository.
3. Monitor `/api/public/health` using an external uptime monitor. A healthy response verifies the app endpoint, not every source.

## Launch gates: remaining external requirements

- Provide an identifiable publisher, direct contact and editorial owner assignments; imported review dates do not provide these.
- Complete human reviews of reference-only guides and any complex contract/billing claims; the original three-step records have not been expanded with invented instructions.
- Set a custom domain and production canonical origin; `/sitemap.xml` uses the serving origin, unique leaf metadata exists, real unknown routes return not-found, and filter query URLs are excluded in robots. Verify public publishing visibility, crawlability and canonical tags after choosing the domain.
- Connect an external uptime monitor.
- Measure real hosted mobile LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; local/browser checks are not a field-performance certification.
- Decide publisher privacy/commercial disclosures and repeat a hosted security review. Passing tests is not an enterprise certification.
