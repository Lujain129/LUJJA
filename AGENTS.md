<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project architecture
- Public pages share a bounded content query through a publishable-key server function; RLS exposes only published content, keeping private records out of SSR.
- Authenticated account and editor pages live below the pathless authenticated layout; each privileged server function checks the caller's database role independently.
- Use the language provider for UI copy and paired content fields; the auth provider owns the sole identity-change listener.
- Published content is immutable to editors; revisions are approved through a database transaction so existing public content stays live until approval.
- Browser-only map code is dynamically imported and uses MapLibre's bundled worker; never import it into the SSR route graph.
- Store media asset pointers in source and retain attribution/source records; private uploaded media is served publicly only after its media record is approved.

- Landmark photo operations use a role-checked server function and an atomic database function; source media is retained on removal so shared records and historical references remain intact.
- Uploaded landmark media uses same-origin public media paths after approval, so preview and published pages resolve the same approved image without environment-specific URLs.
- Account-specific invitation regressions use a read-only authenticated browser check beside existing tests, so stored roles and accepted invitations are verified through the real restricted workspace rather than fixtures.
