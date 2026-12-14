# Known limitations and outstanding acceptance work

The delivered release must not be presented as fully complete against the master brief.

## Content

- Initial collection: 21 landmarks, four articles, one guided experience; not approximately 90 landmarks or 14 distinct Riyadh-area landmarks.
- Ten landmark photographs were recovered and hosted with attribution. Remaining blocked photography is shown as unavailable; not every place has a multi-image gallery.
- Sources were read and linked, but the English/Arabic editorial texts still need independent subject-matter and translation review. A source record is not a guarantee that every nuance is correct.
- Visitor hours and prices are shown only for the limited entries with checked source data. Availability can change; consult the linked official visitor page.
- Only one external tour operator/itinerary was checked. No live operator availability integration exists.

## Accounts and emails

- Password registration/recovery code is implemented, with email sign-in enabled and confirmation retained. Real mailbox delivery, email-link redemption, change-email confirmation, resend delivery and password-change delivery were not exercised end-to-end.
- Managed authentication emails use the current Cloud sender/templates; custom bilingual branded auth-email templates and a verified sender domain are not configured.
- The existing verified admin.lujja@gmail.com account accepted its corrected Super Admin invitation during the December 14 repair. Mailbox/password-recovery delivery remains outside that check.
- Account deletion records a request. Automated deletion, an in-app approval workflow and confirmed retention periods are not implemented.
- Collections are always private; a configurable privacy-settings toggle is not provided.

## Administration

- Working core CRUD/edit/publication/revision tools are present. Super Admin landmark gallery upload, replace, cover selection, reorder and removal are now implemented. Visitor-info and story-gallery forms remain outstanding.
- Review change requests can be recorded but a full discussion/notification loop is not implemented.
- Editor access can be invited/revoked; granular per-editor permission editing and Super Admin team management are not complete.
- Users are listed from the first 100 auth users. General content/admin reads are bounded at 500; full pagination for larger datasets is outstanding.
- Site settings can be stored; every public branding element is not dynamically driven by those settings yet.
- User administration lists deletion requests but does not execute account deletion or ban users.
- No autonomous emails notify editors of review decisions.

## Security and operations

- Authentication, role checks, RLS, input validation, private storage approval, and publication validation are implemented. Do not interpret this as an external security audit.
- Managed auth protections apply. No additional application-level rate limiter was added because no standard durable primitive is provided; threat-model-specific limits require a separately reviewed design.
- Upload MIME, size, browser decoding and file-signature validation is implemented for landmark uploads. Malware scanning and full server-side image re-encoding are not implemented.
- Published revision approval updates allowed text fields, not every numeric/relational/gallery field. Those need expanded typed transactional handling.
- Public content source queries are limited at 1,000 records. Scale requires scoped queries/pagination.
- Maps use the keyless OpenFreeMap basemap and its attribution; third-party service availability is external.
- The app is not published. Production-domain auth redirects, custom-domain email, production smoke tests, load tests and independent accessibility/security review remain outstanding.

## Bilingual polish

- Core navigation, forms, public content and workspace are translated. Some provider error text, proper names, source titles, technical license names and activity-log tokens remain in their source language.
- Search compares both language fields in the same record; it is not machine translation or a semantic synonym engine.

