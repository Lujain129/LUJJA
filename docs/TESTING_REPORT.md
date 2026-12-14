# LUJJA testing report

## Executed and passed

### Automated tests

`bunx vitest run src/test/landmark-photos.test.ts src/test/lujja-rules.test.ts src/test/app-routing.test.tsx --maxWorkers=2`

15 tests passed across three files, including five focused photo-management tests:
- Super Admin-only photo management.
- JPEG/PNG/WebP validation with an 8 MB boundary.
- Rejection of disguised file signatures.
- Reorder preservation and boundary behavior.
- Bilingual descriptions, rights and HTTPS source requirements.
- Home route resolves.
- Saving requires signed-in and verified status.
- Only Super Admin may publish.
- Registration passwords must match.
- External redirect values are rejected.
- Arabic search normalizes vowel marks and alif forms.
- Either-language terms find the paired bilingual record.
- Coordinates are bounded geographically.
- Insecure tour URLs are rejected.
- Submitted role/status fields are excluded from editable content.

### Browser checks with real application data

- Mobile 390×844 and desktop 1440×1000 home rendering; no horizontal overflow.
- Hosted At-Turaif hero photograph renders.
- Arabic language switch changes the heading and document direction to RTL; English restores LTR.
- Country and story detail pages render their own content rather than the parent listing.
- Arabic `البتراء` search returns Petra.
- Saudi Arabia country filtering returns 10 entries in the initial database.
- Signed-in verified temporary account saves At-Turaif; collection reads it back; removal works.
- Profile name change reads back after reload.
- Temporary Super Admin opens real dashboard statistics.
- New bilingual article creation reads back in the admin list.
- Verified source attachment and publication make the article readable through its public URL.
- Editing the published article creates a revision without changing the live title.
- Super Admin approval updates the live title through the public page.
- Temporary Editor opens the workspace, cannot see sensitive team management, and cannot publish.
- Sign-out navigates to `/auth`.
- Final mobile/desktop + signed-in Editor recheck recorded **zero runtime page errors** after fixes.

Only the test-created article/revision/source records were removed after the publication check. Temporary accounts are managed by the session tool.

### Final handover recheck

Public home and atlas were checked again at 390×844 and 1440×1000 after the image fallback update. Both maps visibly rendered geography and numbered clusters; Arabic search returned Petra, RTL switching worked, no horizontal overflow was observed, and no runtime errors or failed network responses were recorded.

### Preview compile validation

The latest harness output was `build OK`. Builds/typechecks were not run manually.

## Issues found and fixed during testing

- JSX in a `.ts` file: renamed to `.tsx`.
- MapLibre v6 import and worker setup compatibility.
- Stale optional-property/types and reusable-button exports.
- Detail routes nested under listings: un-nested route filenames.
- Blocked photography: hosted downloadable licensed sources; clearly labelled unavailable others.
- Auth header/initial public query hydration mismatch: hydration-aware session affordance and loader-initialized query.
- Admin update querying non-existent `status`/`published` columns: entity-specific projection.

## Not executed

- Real email signup/login credentials, confirmation delivery/redemption, resend and password reset through a mailbox.
- Initial owner mailbox confirmation delivery (invitation acceptance itself was verified during the repair below).
- Editor email-invitation delivery and acceptance.
- Password changes, email changes, deletion-request processing.
- Full malicious-file penetration testing beyond signature and decoding validation.
- Every map marker, clustering thresholds, pinch gestures and all filters on every viewport.
- Database restore into a separate clean environment.
- Production deployment, custom domains, high-volume pagination/load and external security audit.
- Independent fact/translation review of every seeded historical claim.

See `KNOWN_LIMITATIONS.md` for remaining acceptance work; no unexecuted test is counted as passed.

## December 14 refinement checks

- Existing UI recolored with the specified teal/turquoise/terracotta/ochre/olive/navy/cream palette; uploaded logo and real photographs retained.
- Public pages, Arabic/English direction, map rendering, Arabic Petra search and country filtering checked at 430×786 and 1440×1000, without horizontal overflow or runtime page errors.
- Temporary Super Admin reached all existing workspace tabs. A QA-only landmark accepted real licensed photo uploads. Upload, replace, reorder, set-cover, remove-gallery and clear-cover results persisted and public cover/gallery images loaded.
- Phone-sized real upload confirmed by stored cover metadata and public image readback; Arabic photo tools showed no horizontal overflow.
- Editor UI omitted Publish, photo-management and sensitive team tools. Direct backend draft publication failed with “Only Super Admin may publish”; live-photo action failed with “Only Super Admin may manage landmark photographs”; pre-approved media insertion failed with RLS denial.
- Verified-account favorites were read back through My Collection after hydration.
- QA landmark, its sources, photos, media objects and temporary role were cleaned up; real records and owner invitation retained.
- Initial owner account does not yet exist. Its invitation is pending. Owner password login and mailbox confirmation/recovery are **not verified**; no password was created or exposed. The existing secure registration/confirmation/invitation-acceptance flow is connected with direct links.

## December 14 owner invitation repair (supersedes the earlier owner status)

- Found one verified account for admin.lujja@gmail.com, with no stored admin role, and one pending Super Admin invitation incorrectly addressed to damin.lujja@gmail.com.
- Corrected the existing invitation only; no account was created, no password was changed and no role was inserted through an administrative data edit.
- Signed in as the named existing account using the secure session tool and clicked Accept invitation on the real page. The existing authenticated database function stored the role and acceptance atomically.
- Readback confirmed the invitation email, accepted user ID and existing verified account match, with the stored super_admin role.
- The read-only regression check is `python3 src/test/admin-invitation.browser.py`, after a separate secure session command for the owner. It checks actual dashboard access, the stored role shown by Admin team, the accepted invitation and Settings without changing content.

- Owner browser regression passed on a phone-sized viewport, with zero runtime errors. Existing automated suite: 15/15 passed; latest preview check: build OK. Database readback found exactly one owner account and one matching accepted invitation, and no invitation for the incorrect email.
