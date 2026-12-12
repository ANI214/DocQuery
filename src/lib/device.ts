import { createHmac } from "crypto";
import { db } from "@/lib/db";

const DEVICE_FINGERPRINT_PATTERN = /^[a-zA-Z0-9_-]{16,128}$/;

export function hashDeviceFingerprint(visitorId: string): string {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET must be configured to store device fingerprints.");
  }

  if (!DEVICE_FINGERPRINT_PATTERN.test(visitorId)) {
    throw new Error("Invalid device fingerprint.");
  }

  return createHmac("sha256", secret).update(visitorId).digest("hex");
}

export async function recordDevice(
  userId: string,
  visitorId: string,
): Promise<void> {
  const fingerprintHash = hashDeviceFingerprint(visitorId);

  await db.device.upsert({
    where: {
      userId_fingerprintHash: { userId, fingerprintHash },
    },
    create: { userId, fingerprintHash },
    update: { lastSeenAt: new Date() },
  });
}
