# Setup, recovery, export and backup

## Running the source

Install Bun, run `bun install`, supply configuration from `.env.example`, then `bun run dev`. The template's Vite configuration includes Lovable integration and targets the platform-compatible Worker runtime. An independent host may require adapting the build/deployment adapter; that path has not been tested.

## Managed services

The source does not implement Auth/Storage service internals. It uses a compatible managed service with `auth.users`, role-aware Data API and `storage.objects`.

Apply application migrations in chronological filename order to an empty compatible service. Create private `lujja-media` bucket (8 MB, JPEG/PNG/WebP), then import seed data. The migrations include profile creation, roles, editorial access, revisions, publication checks and storage policies.

`db/seed.sql` is for an empty application dataset only. It is not idempotent and must not be replayed on the live database. It contains the initial cultural dataset, not live user data.

## Cloud owner setup

The invited owner uses the exact invited email, registers, confirms the email and accepts `/admin-setup`. Do not create a shared password. The `/account` page changes email or password; `/auth` starts recovery.

For lost access, use email recovery. If the mailbox itself is unavailable, a project owner with Cloud access must verify identity and manage the account through the Users view; do not bypass this by assigning roles from user-editable metadata.

## Database backups

Use the Cloud Database export/backups controls for a managed backup. Export all public application tables, not only the seed. Secure auth-account exports are separate and must be handled through the managed service; do not expose password hashes in ordinary source packages.

An independently administered compatible PostgreSQL environment can use its own authorized `pg_dump` workflow. Cloud database/password/service credentials are not available for handover and are not included here.

Restore order: managed service setup → application schema → countries/categories → cities → profiles/roles via secure auth import → landmarks/stories/tours → galleries/visitor details/sources/relationships → favorites/revisions/media/settings/logs.

## Media backup

- The source package includes available static asset copies under `public/images/`, with exported pointers remapped locally.
- User-uploaded files in private storage are separate. Download approved and unapproved storage objects through authorized storage tooling and retain paths, MIME type, alt text, credit and license from `media_library`.
- Preserve attribution and share-alike license obligations. Resizing/cropping is disclosed in the image credit UI.
- Live records may contain platform-specific asset URLs; remap those when moving hosts.

## Secrets and deployment

Environment secrets, session tokens, passwords, Cloud account internals, private storage objects, hosting settings, domains and email DNS are intentionally excluded from ZIP. Set new-host secrets through that host's secure settings. Browser config contains public keys only.

Configure same-origin signup and reset redirects, ensure `/reset-password` and `/admin-setup` are allowed, and test them on the final public domain. Publish from Lovable only after reviewing limitations and security checks.
