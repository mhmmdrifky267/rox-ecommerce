import { createHash, createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
let lastRateLimitCleanupAt = 0;

export function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createRateLimitKey(scope: string, value: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required for password reset rate limiting");

  return createHmac("sha256", secret).update(`${scope}:${value}`).digest("hex");
}

export async function consumeResetRateLimit(key: string, limit: number) {
  const now = new Date();
  const windowStartedAt = new Date(now.getTime() - RATE_WINDOW_MS);
  const expiresAt = new Date(now.getTime() + RATE_WINDOW_MS);
  const result = await prisma.$queryRaw<{ allowed: boolean }[]>`
    INSERT INTO "password_reset_rate_limits" ("key", "count", "windowStartedAt", "expiresAt")
    VALUES (${key}, 1, ${now}, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "password_reset_rate_limits"."windowStartedAt" <= ${windowStartedAt} THEN 1
        ELSE "password_reset_rate_limits"."count" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "password_reset_rate_limits"."windowStartedAt" <= ${windowStartedAt} THEN ${now}
        ELSE "password_reset_rate_limits"."windowStartedAt"
      END,
      "expiresAt" = CASE
        WHEN "password_reset_rate_limits"."windowStartedAt" <= ${windowStartedAt} THEN ${expiresAt}
        ELSE "password_reset_rate_limits"."expiresAt"
      END
    RETURNING "count" <= ${limit} AS "allowed"
  `;

  return result[0]?.allowed === true;
}

export function getClientIp(headers: Headers) {
  const forwardedFor = headers.get("x-forwarded-for");
  const forwardedIp = forwardedFor?.split(",")[0]?.trim();
  return forwardedIp || headers.get("x-real-ip")?.trim() || null;
}

export async function removeExpiredResetRateLimits() {
  const now = Date.now();
  if (now - lastRateLimitCleanupAt < RATE_LIMIT_CLEANUP_INTERVAL_MS) return;

  lastRateLimitCleanupAt = now;
  try {
    await prisma.passwordResetRateLimit.deleteMany({
      where: { expiresAt: { lt: new Date(now) } },
    });
  } catch (error) {
    lastRateLimitCleanupAt = 0;
    throw error;
  }
}
