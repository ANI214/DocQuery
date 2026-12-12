"use client";

import FingerprintJS from "@fingerprintjs/fingerprintjs";

let visitorIdPromise: Promise<string> | null = null;

export function getVisitorId(): Promise<string> {
  visitorIdPromise ??= FingerprintJS.load().then(async (agent) => {
    const result = await agent.get();
    return result.visitorId;
  });

  return visitorIdPromise;
}
