import { z } from "zod";
import { getSupabaseConfig } from "../supabase/config";
import {
  appRedirectPathSchema,
  type AppRedirectPath,
} from "../validations/auth";

const siteUrlSchema = z.object({ url: z.string().url() }).strict();
const externalUrlSchema = z.object({ url: z.string().url() }).strict();

export function getSafeAppPath(value: unknown): AppRedirectPath {
  const parsed = appRedirectPathSchema.safeParse({ path: value });
  return parsed.success ? parsed.data.path : "/login";
}

export function getSiteOrigin(): URL {
  const parsed = siteUrlSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SITE_URL,
  });

  if (!parsed.success) {
    throw new Error("NEXT_PUBLIC_SITE_URL is missing or invalid");
  }

  const siteUrl = new URL(parsed.data.url);
  const isLocalhost =
    siteUrl.hostname === "localhost" || siteUrl.hostname === "127.0.0.1";
  const validProtocol =
    siteUrl.protocol === "https:" ||
    (siteUrl.protocol === "http:" && process.env.NODE_ENV !== "production" && isLocalhost);

  if (!validProtocol) {
    throw new Error("Site URL must use HTTPS outside local development");
  }

  return new URL(siteUrl.origin);
}

export function getAbsoluteAppRedirect(value: unknown): URL {
  return new URL(getSafeAppPath(value), getSiteOrigin());
}

export function getAuthCallbackRedirect(next: unknown): string {
  const callbackUrl = getAbsoluteAppRedirect("/auth/callback");
  callbackUrl.searchParams.set("next", getSafeAppPath(next));
  return callbackUrl.toString();
}

export function getTrustedOAuthRedirect(value: unknown): string | null {
  const parsed = externalUrlSchema.safeParse({ url: value });
  if (!parsed.success) {
    return null;
  }

  const destination = new URL(parsed.data.url);
  const supabaseUrl = new URL(getSupabaseConfig().url);
  const callbackValues = destination.searchParams.getAll("redirect_to");
  const callback =
    callbackValues.length === 1
      ? externalUrlSchema.safeParse({ url: callbackValues[0] })
      : null;

  if (!callback?.success) {
    return null;
  }

  const callbackUrl = new URL(callback.data.url);
  const callbackNext = callbackUrl.searchParams.getAll("next");
  const validCallbackNext =
    callbackNext.length === 1 &&
    appRedirectPathSchema.safeParse({ path: callbackNext[0] }).success;

  if (
    destination.origin !== supabaseUrl.origin ||
    destination.pathname !== "/auth/v1/authorize" ||
    destination.protocol !== supabaseUrl.protocol ||
    destination.searchParams.get("provider") !== "google" ||
    callbackUrl.origin !== getSiteOrigin().origin ||
    callbackUrl.pathname !== "/auth/callback" ||
    !validCallbackNext
  ) {
    return null;
  }

  return destination.toString();
}