# Multi Chat for Hermes

Independent **1–16 real-TUI conversation panes** inside the existing **Hermes Web Dashboard** at `/multi-chat`. Normal `/chat` is unchanged. Empty slots do not start agents; reducing the visible count hides connected panes without stopping their work.

![Five disposable Hermes TUI conversations](../docs/media/five-panes.png)

*Native help output in disposable demo projects, with account/session identifiers masked; no model responses.*

## Compatibility before installation

**Experimental preview.** Requires a **default-profile Hermes Web Dashboard** whose backend serves the read-only **`GET /api/pty/status`** route, and Linux/POSIX (native Windows is unsupported; macOS/WSL are not verified). No Desktop plugin is provided.

Compatibility is **feature-detected, not version-pinned**. `plugin.yaml` declares `requires_hermes: ">=0.22.6"` with no ceiling; the bundle checks only that it is running in the default-profile dashboard and asks Hermes for each pane's terminal status. A Hermes build without that route fails closed: no terminal is attached, no input is enabled and the pane says why. Do not weaken authentication or downgrade Hermes merely to make this plugin run.

## Catalog review status

[Maintainer review](https://github.com/NousResearch/hermes-agent/pull/149251) asked for feature-based compatibility instead of an exact version/commit guard, and for a public read-only PTY-status seam instead of private core reads. v0.2.3 does both: the exact-build gate and the `<0.22.7` ceiling are gone, and retention is read only through Hermes's own `GET /api/pty/status`. The package ships **no Python code and imports nothing from Hermes core**. Listing still waits for that route to land in a Hermes release; until then every released build fails closed as described above.

## Installation disclosures

Read these before enabling this package:

- **No core integration:** the package is a frontend bundle, a stylesheet, notices, this README and a no-op `__init__.py`. It contains no Python route and reads no Hermes registry, marker file or other private core state.
- **API access and trust:** before reattaching, each pane calls Hermes's own read-only `GET /api/pty/status?channel=…&attach=…`, which reports whether a retained terminal still exists and gives its opaque attachment key and durable session ID. It returns no transcript or authentication/model secret and is protected by the dashboard's existing session gate. The plugin adds no route of its own and runs nothing inside the dashboard process.
- **Processes and permissions:** explicitly starting/resuming a pane asks Hermes's existing `/api/pty` endpoint to launch/attach the real TUI. These are real processes and agent sessions with normal Hermes tool permissions and approvals, not transcript previews. The plugin does not execute its own shell commands, provide another agent executor, auto-approve actions or raise resource limits. Native agents can make network/tool calls under the user's existing configuration.
- **Network and credentials:** assets and xterm dependencies are bundled locally. Plugin requests use the authenticated same-origin Hermes SDK; there is no plugin telemetry, runtime CDN, independent provider API, credential-store access or additional service. The plugin does not read `.env`, `auth.json`, browser credential stores or another tool's login; authentication and ticket-bearing WebSocket URLs stay SDK-managed.
- **Directory metadata:** when explicitly browsing projects, the frontend uses Hermes's existing authenticated `/api/fs/list?profile=default` endpoint to list a selected parent folder's immediate directories. Native file-access restrictions and sensitive-path filtering apply. It does not read file contents, recursively scan, write/register projects or execute commands.
- **Stored data:** per-tab sessionStorage holds pane selections, workspaces, the selected projects-directory path and layout. IndexedDB/localStorage hold same-origin ownership reservations and release proofs. These include session/attachment identifiers, not transcripts, prompt drafts or credentials. The browser reservations do not coordinate other browsers/devices, normal Chat or CLI. Hermes itself reads its session markers to answer the status route; the plugin never opens them.
- **Work continues when hidden:** the existing 16-PTY capacity is shared with other dashboard views. Hidden connected panes still count. Closing, disabling or uninstalling this view is not cancellation; use native `/stop` to interrupt a turn. Detached terminal retention/eviction and gateway cleanup remain Hermes's policies.
- **Non-atomic reconnect limit:** a child can exit between the read-only retention check and WebSocket upgrade. Hermes can then create an idle replacement. No prompt/input is replayed; a strict attach-only guarantee needs an upstream capability that this plugin does not supply.
- **Verification limits:** real-Hermes disposable testing exercised all 1–16 empty layouts and five simultaneous TUI conversations. It did not verify sixteen active model sessions, model inference/tools/approvals end to end, sustained load, Firefox/Safari or real mobile IME/clipboard behavior.

## Use and updates

Catalog installation by name is available only after Hermes maintainers accept the listing. This repository/package does not itself imply catalog admission, verification or Nous endorsement.

For an accepted catalog listing, use Hermes's normal plugin installation, consent and update controls. Updates must point to another reviewed catalog SHA; this package contains **no self-updater**. The separate preview-first standalone installer is not included in this distribution.

After installing/enabling in a supported default profile, rescan dashboard extensions, reload and open **Multi Chat**. Select **Visible panes**, choose a project and explicitly start/resume each conversation. Wait for **connected** and the native TUI's **ready** state before typing. Dashboard plugins hot-mount on rescan; this package contains no Python, so no dashboard restart is ever needed for it. This package never restarts a service.

The no-op `__init__.py` exists for Hermes 0.22.6's directory-plugin validation (the declared floor); newer validators treat the package as manifest-only. It registers no tools, hooks, middleware, environment requirements, providers or background jobs.

## Source and documentation

The reviewable TypeScript source, dependency lockfile, reproducible build scripts, security automation and aggregate verification records are in the [public source repository](https://github.com/BColsey/hermes-multi-chat). The generated `catalog/dashboard/` payload is byte-compared with the main build by `npm run catalog:check`. No dependency installation is required at plugin runtime; existing Hermes supplies React and PTY execution.

[Compatibility and limits](../docs/compatibility.md) · [Integration contracts](../docs/contracts.md) · [Usage](../docs/usage.md) · [Catalog review procedure](../docs/catalog.md)

[MIT](LICENSE) © 2026 BColsey. Bundled xterm, fit and Unicode11 notices are preserved in `dashboard/dist/licenses/`.

Independent community plugin; not affiliated with or endorsed by Nous Research.
