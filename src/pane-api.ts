import { connectionParams, type Target } from "./state";
/** Hermes core's read-only `GET /api/pty/status` answer. */
export type Inspection =
  | { retained: false }
  | { retained: true; session_id: string | null; attach: string };
/** A user-facing cause for a failed `GET /api/pty/status` lookup. */
export function statusFailure(error: unknown): string {
  // The SDK's ApiError carries the HTTP status; 0 means no response.
  if ((error as { status?: unknown } | null)?.status === 404)
    return "This Hermes build has no read-only GET /api/pty/status route, so Multi Chat cannot tell a retained terminal from a dead one and will not attach: it could respawn a terminal. Upgrade Hermes, then retry.";
  return "The read-only terminal status lookup (GET /api/pty/status) failed. No input will be sent; check the connection and sign-in, then retry.";
}
/** Observation, not a second execution API. Only an explicit new/resume intent
 * grants one creation attempt; restoration and network retries never do. */
export class PaneAPI {
  constructor(
    private target: Target,
    readonly read: () => Promise<Inspection>,
    private mayCreate: boolean,
    private attempted: () => void,
  ) {}
  async params(): Promise<Record<string, string>> {
    const state = await this.read();
    if (state.retained) {
      if (
        !(
          state.attach === this.target.attach ||
          state.attach.startsWith(this.target.attach + "\0")
        )
      )
        throw new Error("Retained terminal identity mismatch.");
      return { channel: this.target.channel, attach: state.attach };
    }
    if (!this.mayCreate)
      throw new Error(
        "No retained terminal. Close this view and explicitly resume its saved conversation; no replacement was spawned.",
      );
    this.mayCreate = false;
    this.attempted();
    return connectionParams(this.target);
  }
}
