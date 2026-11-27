import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { getDb } from "@/db";
import * as schema from "@/db/schema";

export const ACCOUNT_LOCKOUT_MAX_ATTEMPTS = 5;
export const ACCOUNT_LOCKOUT_MINUTES = 30;

export function isAccountLocked(lockedUntil: Date | null | undefined, now = new Date()): boolean {
  if (!lockedUntil) return false;
  return lockedUntil.getTime() > now.getTime();
}

export function computeNextLockout(failedAttempts: number, now = new Date()): Date | null {
  if (failedAttempts < ACCOUNT_LOCKOUT_MAX_ATTEMPTS) return null;
  return new Date(now.getTime() + ACCOUNT_LOCKOUT_MINUTES * 60 * 1000);
}

let authInstance: ReturnType<typeof createAuth> | null = null;

function createAuth() {
  const db = getDb();
  return betterAuth({
    appName: "NEXORA ERP",
    baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
        twoFactor: schema.twoFactors,
      },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
    },
    session: {
      expiresIn: 60 * 60 * 8, // 8 jam sesuai docs/security.md
      updateAge: 60 * 30,
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    plugins: [
      twoFactor({
        issuer: "NEXORA ERP",
      }),
      nextCookies(),
    ],
  });
}

export function getAuth() {
  if (!authInstance) {
    authInstance = createAuth();
  }
  return authInstance;
}
