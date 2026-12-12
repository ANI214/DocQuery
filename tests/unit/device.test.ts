import { afterEach, describe, expect, it } from "vitest";
import { hashDeviceFingerprint } from "@/lib/device";

describe("device fingerprint hashing", () => {
  afterEach(() => {
    delete process.env.AUTH_SECRET;
  });

  it("returns a stable HMAC without exposing the visitor ID", () => {
    process.env.AUTH_SECRET = "test-secret";

    const hash = hashDeviceFingerprint("visitor_1234567890");

    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toContain("visitor");
    expect(hash).toBe(hashDeviceFingerprint("visitor_1234567890"));
  });

  it("rejects malformed visitor IDs", () => {
    process.env.AUTH_SECRET = "test-secret";

    expect(() => hashDeviceFingerprint("invalid visitor")).toThrow(
      "Invalid device fingerprint.",
    );
  });
});
