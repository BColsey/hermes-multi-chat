import { describe, it, expect, vi } from "vitest";
import { PaneAPI, statusFailure } from "../src/pane-api";
import { newTarget } from "../src/state";
describe("observed retained PTY", () => {
  it("names a missing Hermes status route instead of a generic failure", () => {
    expect(statusFailure({ status: 404 })).toMatch(
      /no read-only GET \/api\/pty\/status route.*Upgrade Hermes/,
    );
    expect(statusFailure({ status: 500 })).toMatch(/failed\. No input/);
    expect(statusFailure(undefined)).toMatch(/failed\. No input/);
  });
  it("permits just one explicit create and refuses to respawn after retention is lost", async () => {
    const attempted = vi.fn(),
      target = newTarget("/tmp/a");
    const api = new PaneAPI(
      target,
      async () => ({ retained: false }),
      true,
      attempted,
    );
    expect(await api.params()).toMatchObject({
      cwd: "/tmp/a",
      profile: "default",
    });
    await expect(api.params()).rejects.toThrow(/retained/);
    expect(attempted).toHaveBeenCalledOnce();
  });
  it("never treats refresh as permission to create another agent", async () => {
    const api = new PaneAPI(
      newTarget("/tmp/a"),
      async () => ({ retained: false }),
      false,
      () => {},
    );
    await expect(api.params()).rejects.toThrow(/retained/);
  });
  it("uses the actual opaque registry key and omits resume to avoid canonicalization/takeover", async () => {
    const target = newTarget("", "old-before-compression");
    const api = new PaneAPI(
      target,
      async () => ({
        retained: true,
        session_id: "current-after-new",
        attach: target.attach + "\0default\0actual-registry-target",
      }),
      false,
      () => {},
    );
    expect(await api.params()).toEqual({
      channel: target.channel,
      attach: target.attach + "\0default\0actual-registry-target",
    });
    expect(await api.params()).not.toHaveProperty("resume");
  });
  it("fails closed on an attachment that is not the pane's own", async () => {
    const api = new PaneAPI(
      newTarget("/tmp/a"),
      async () => ({ retained: true, session_id: "s", attach: "another" }),
      false,
      () => {},
    );
    await expect(api.params()).rejects.toThrow(/identity/);
  });
});
