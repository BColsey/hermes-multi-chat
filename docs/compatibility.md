# Compatibility and limits

[Docs](index.md) / Compatibility

## Supported preview configuration

| Component | Requirement |
| --- | --- |
| Hermes | Any build serving the read-only `GET /api/pty/status` route (declared floor `>=0.22.6`, no ceiling) |
| Interface | Web Dashboard; not Hermes Desktop |
| Profile | Default only |
| Plugin execution | None: the package is frontend-only, so `plugins.isolation` does not apply |
| SDK | Dashboard SDK 1.1.0 (`fetchJSON`, `buildWsUrl`) |
| Server | POSIX PTY environment; native Linux verified |
| Browser | Chromium 145 verified; IndexedDB/session/local storage must work |
| Installation | Python 3.11+ for the standalone installer; prebuilt release needs no Node.js/npm |

Compatibility is detected at runtime, not pinned. Before attaching, each pane asks Hermes whether its retained terminal is still alive. A build without that route fails closed with an explicit message instead of risking a respawn, so the `requires_hermes` floor is not a claim that every 0.22.6+ build works: the route is the requirement. Locally modified core code still needs revalidation.

Do not downgrade/patch a working Hermes installation to satisfy this plugin. Wait for a Hermes release that serves the status route, or perform an isolated compatibility assessment and its regression tests.

Catalog listing is waiting on [maintainer-requested changes](https://github.com/NousResearch/hermes-agent/pull/149251): the public read-only PTY-status route and feature-based compatibility. v0.2.3 implements the plugin side of both; it claims nothing about builds that lack the route.

## What was verified

The [v0.2.3 verification summary](../verification/0.2.3.json) records checks without private credentials, machine paths or transcripts. The 27-test real-dashboard suite, covering retained-terminal loss, authentication/error cases, directory browsing and prior pane behavior, was run on an exact export of the tagged commit against a disposable dashboard built from the proposed status route: 27 of 27 on a warmed home; on a fresh home 25 passed and two failed, then passed when re-run individually. The summary records both runs, the tested asset digests and a saved fail-closed probe against a Hermes build without the route.

All 1–16 empty layout counts and five simultaneous real TUI conversations were tested. Sixteen active model/tool sessions were not load-tested; the existing 16-PTY capacity remains shared with other views.

- Frontend typecheck, lint, unit tests, local bundle build and runtime dependency audit.
- The status lookup's retained/not-retained contract, real opaque registry key and no-respawn refusal with a stubbed Hermes route.
- Installer checksum/path validation, preview-only behavior, file/config failure recovery, disable/uninstall/rollback and scope/capability refusal.
- Actual Hermes config-writer integration against **temporary profiles**, preserving unrelated model/plugin settings, comments and a history sentinel.
- Real Hermes browser tests: independent conversations/workspaces/input; pane resizing/maximizing without remounts; refresh/reconnect without prompt replay; retained-terminal loss; native `/new` and `/resume`; session-only model changes; delayed workspace responses; auth and single-use tickets; normal Chat; disable/removal with history retained; early-input refusal without partial prompts.
- Cloned sessionStorage with Web Locks unavailable, including a real plain LAN HTTP origin. Loopback HTTP is a secure browser context; the portable test records which context it used instead of pretending they are the same.

Screenshots use only disposable workspaces and native TUI output. They do not demonstrate a model tool run.

## Known attachment race

Before automatic reattachment, each pane asks Hermes's `GET /api/pty/status` whether a PTY is retained. The following WebSocket upgrade is a separate operation. If the child exits between those two operations, the Hermes backend can create an **idle replacement** before the plugin notices a mismatch.

**No prompt is replayed**, and ordinary detected retention loss refuses automatic creation. Nevertheless, “never respawn under any timing” is not guaranteed. Making the operation atomic requires an additive core/upstream `attach_only` feature. This release neither patches Hermes nor claims that feature exists.

One explicit new/resume selection permits one creation attempt. If its acknowledgement is lost, you may need to choose the session again rather than have the plugin risk duplicate work.

## Retention is not job scheduling

The existing backend retains at most **16 PTYs**, with a **30-minute detached TTL** and **1 MiB replay buffer** per terminal. Capacity pressure can evict detached terminals earlier. Gateway execution can outlive a terminal; expiry is not a reliable cancellation mechanism.

These are Hermes's own limits, not limits increased by this plugin. See [lifecycle](usage.md#closing-a-view-is-not-stopping-work) before closing a view, disabling the plugin or restarting anything.

## Not yet verified

- Actual model inference/streaming, model-driven tool execution and approval/clarification paths end to end.
- Long-running model work and a 30-minute idle/retention soak.
- Firefox, Safari and real mobile-device IME/OS clipboard permissions.
- Multi-pane model/tool memory use, throughput or performance under load, including sixteen simultaneously active agents.
- Arbitrary providers, named profiles or Hermes builds that predate the status route.

Native TUI paths remain in place, but preserving a path is not the same as testing it. No permissions, authentication policies, model defaults or production resource limits are changed to compensate.

## Browser ownership boundary

Atomic reservations coordinate pages in **one browser origin/storage partition**. They do not coordinate another browser/device, a normal Chat tab or a CLI session. Explicit resume warns about those clients. Crash recovery is manual; a background tab must never lose ownership merely because it is quiet.

[Use Multi Chat](usage.md) · [Troubleshoot](troubleshooting.md) · [Integration details](contracts.md)
