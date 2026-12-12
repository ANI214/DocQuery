"use server";

import { db } from "@/lib/db";
import { sendVerificationEmail, sendPasswordResetEmail } from "@/lib/mail";
import { hashPassword } from "@/lib/password";
import { recordDevice } from "@/lib/device";
import {
  signupSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validators";
import { randomBytes } from "crypto";

export async function signupAction(formData: FormData) {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    visitorId: formData.get("visitorId"),
  };

  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const existing = await db.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (existing) {
    return { error: { email: ["An account with this email already exists."] } };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
    },
  });
  await recordDevice(user.id, parsed.data.visitorId);

  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await db.verificationToken.create({
    data: {
      identifier: parsed.data.email,
      token,
      expires,
    },
  });

  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify?token=${token}&email=${encodeURIComponent(parsed.data.email)}`;
  await sendVerificationEmail(parsed.data.email, verifyUrl);

  return { success: true };
}

export async function verifyEmailAction(token: string, email: string) {
  const record = await db.verificationToken.findFirst({
    where: { identifier: email, token },
  });

  if (!record || record.expires < new Date()) {
    return { error: "Invalid or expired verification link." };
  }

  await db.user.update({
    where: { email },
    data: { emailVerified: new Date() },
  });

  await db.verificationToken.delete({
    where: {
      identifier_token: { identifier: email, token },
    },
  });

  return { success: true };
}

export async function requestPasswordReset(formData: FormData) {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const user = await db.user.findUnique({
    where: { email: parsed.data.email },
  });

  // Always report success — don't reveal whether an email is registered.
  if (user) {
    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    await db.verificationToken.create({
      data: { identifier: parsed.data.email, token, expires },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}&email=${encodeURIComponent(parsed.data.email)}`;
    await sendPasswordResetEmail(parsed.data.email, resetUrl);
  }

  return { success: true };
}

export async function resetPasswordAction(
  token: string,
  email: string,
  formData: FormData,
) {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const record = await db.verificationToken.findFirst({
    where: { identifier: email, token },
  });

  if (!record || record.expires < new Date()) {
    return { error: "Invalid or expired reset link." };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  await db.user.update({
    where: { email },
    data: { passwordHash },
  });

  await db.verificationToken.delete({
    where: {
      identifier_token: { identifier: email, token },
    },
  });

  return { success: true };
}
