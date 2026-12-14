# LUJJA | لُجّة

Beyond the Surface — a bilingual cultural discovery platform.

## Delivered application

- English and Arabic UI with RTL/LTR language switching.
- Public home, interactive atlas, destinations, landmark details, stories, external tours and About pages.
- 21 referenced landmarks, four bilingual articles and one verified external experience in the initial dataset.
- Email/password registration, confirmation, resend, password recovery, profile editing, private saved collections, deletion requests and sign-out.
- Role-checked editorial workspace: drafts, source records, publication, revisions, review decisions, destinations, categories, media uploads, users, editor invitations, activity history and site settings.
- PostgreSQL migrations, seed data, permissions and database publication validation.

This is a working initial release, **not full acceptance of every requirement in the master brief**. See [known limitations](docs/KNOWN_LIMITATIONS.md) and [test report](docs/TESTING_REPORT.md).

## Development

Use Bun and a current Node-compatible development environment.

```sh
bun install
bun run dev --host 0.0.0.0 --port 8080
```

Create local configuration from `.env.example` and use a compatible PostgreSQL/Auth/Storage service. The browser receives only the public project URL and publishable key. Server secrets stay server-side. In Lovable, Cloud provides this configuration automatically; Cloud credentials are not part of the exported source.

```sh
bun run test --maxWorkers=2
bun run build
```

The app uses React 19, TanStack Start/Router/Query, Tailwind 4, Zod and MapLibre. Server functions target a Worker-compatible runtime, not a traditional Node server.

## Database setup

For a **new, empty compatible database**, apply the ordered application migration files in `drizzle/migrations/` through your database migration process, then import `db/seed.sql`. Do not replay initial migrations against the already provisioned Cloud database.

The source package includes `db/schema.sql`, a concatenation of these ordered application migrations for review and handover. The schema assumes compatible managed `auth` and `storage` schemas and roles (`anon`, `authenticated`, `service_role`). It does not create or replace those managed services.

Create the private `lujja-media` storage bucket with an 8 MB limit and allow JPEG, PNG and WebP. See [setup and backup](docs/SETUP_AND_BACKUP.md).

## Initial Super Admin

1. Sign in with the existing verified **admin.lujja@gmail.com** account; do not register again.
2. Open `/admin-setup` and click **Admin**, or open `/admin` directly.
3. The corrected invitation has already been accepted by that account and its stored role is Super Admin.
4. See [current access instructions](docs/ADMIN_ACCESS.md) for the exact preview addresses.
5. Change email/password in `/account`; password recovery is available from `/auth`.

No password is pre-created, stored in the repository or included in the ZIP. The invitation does not activate until the email is verified and accepted.

## Content workflow

Editors create drafts and attach complete English/Arabic content and source records. Only Super Admins can publish. A database trigger rejects publication without complete required bilingual fields, a verified HTTPS source and image attribution when an image is present.

Edits to a published landmark, story or tour create a revision. The existing public record remains visible. Super Admin approval applies allowed revision fields in one database transaction. Tours open the external operator; there is no internal booking or payment.

## Assets and source package

Project media uses asset-pointer JSON and retains named photographer, license and source information. Some source photos were blocked by their host; unavailable images are explicitly labelled, never replaced by unrelated imagery.

The downloadable ZIP contains source, migrations, seed, documentation and available asset copies. Exported media pointers are remapped to bundled `public/images/` copies where downloadable. Live database records, account credentials, environment secrets, private storage uploads and hosting settings are **not** included. See the backup guide before transferring a live deployment.
