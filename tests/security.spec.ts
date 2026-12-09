import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import type { Database } from "../src/lib/supabase/database.types";

type SupabaseConfig = {
  anonKey: string;
  url: string;
};

function readSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anonKey ? { url, anonKey } : null;
}

function createPublicClient(config: SupabaseConfig) {
  return createClient<Database>(config.url, config.anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

test("successful login does not store tokens in localStorage", async ({ page }) => {
  const config = readSupabaseConfig();
  const email = process.env.E2E_LOGIN_EMAIL;
  const password = process.env.E2E_LOGIN_PASSWORD;
  test.skip(
    !config || !email || !password,
    "Configure Supabase URL/key and E2E_LOGIN_EMAIL/E2E_LOGIN_PASSWORD",
  );
  if (!email || !password) return;

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/dashboard(?:\/|$)/);

  const storage = await page.evaluate(() => {
    const entries = Object.entries(localStorage);
    return {
      keys: entries.map(([key]) => key),
      containsJwt: entries.some(([, value]) =>
        /(?:^|[^A-Za-z0-9_-])eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/.test(
          value,
        ),
      ),
    };
  });

  expect(
    storage.keys.some((key) => /(?:supabase|sb-).*auth-token/i.test(key)),
  ).toBe(false);
  expect(storage.containsJwt).toBe(false);
});

test("inactive users are signed out after 30 minutes", async ({ page }) => {
  const email = process.env.E2E_LOGIN_EMAIL;
  const password = process.env.E2E_LOGIN_PASSWORD;
  test.skip(!email || !password, "Configure E2E_LOGIN_EMAIL and E2E_LOGIN_PASSWORD");
  if (!email || !password) return;

  await page.clock.install();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/dashboard(?:\/|$)/);

  await page.clock.fastForward(30 * 60 * 1000);
  await expect(page).toHaveURL(/\/login$/);
});

test("dashboard redirects visitors without a session to login", async ({ page }) => {
  const config = readSupabaseConfig();
  test.skip(!config, "Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY");

  await page.context().clearCookies();
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});

test("login returns the same generic error for unknown and invalid-password accounts", async ({
  page,
}) => {
  const config = readSupabaseConfig();
  const knownEmail = process.env.E2E_LOGIN_EMAIL;
  const unknownEmail = process.env.E2E_UNKNOWN_EMAIL;
  const password = process.env.E2E_INVALID_PASSWORD ?? "invalid-password-for-test";
  test.skip(
    !config || !knownEmail || !unknownEmail,
    "Configure Supabase URL/key, E2E_LOGIN_EMAIL and E2E_UNKNOWN_EMAIL",
  );
  if (!knownEmail || !unknownEmail) return;

  const messages: string[] = [];
  for (const email of [knownEmail, unknownEmail]) {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    const error = page.getByTestId("login-error");
    await expect(error).toBeVisible();
    messages.push((await error.innerText()).trim());
  }

  expect(messages[0]).toBe(messages[1]);
  expect(messages[0]).not.toMatch(
    /user not found|email not found|no existe|no encontrado|no registrado/i,
  );
});

test("login ignores an external redirect target", async ({ page }) => {
  const config = readSupabaseConfig();
  const unknownEmail = process.env.E2E_UNKNOWN_EMAIL;
  test.skip(
    !config || !unknownEmail,
    "Configure Supabase URL/key and E2E_UNKNOWN_EMAIL",
  );
  if (!unknownEmail) return;

  await page.goto("/login?redirect=https%3A%2F%2Fevil.com");
  const origin = new URL(page.url()).origin;
  await page.getByLabel("Email").fill(unknownEmail);
  await page.getByLabel("Contraseña").fill("invalid-password-for-test");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByTestId("login-error")).toBeVisible();

  expect(new URL(page.url()).origin).toBe(origin);
  expect(page.url()).toContain("/login");
});

test("anonymous clients cannot read the audit security log fixture", async () => {
  const config = readSupabaseConfig();
  const auditLogId = process.env.E2E_AUDIT_LOG_ID;
  test.skip(
    !config || !auditLogId,
    "Configure Supabase URL/key and E2E_AUDIT_LOG_ID for an existing audit row",
  );
  if (!config || !auditLogId) return;

  const auditClient = createClient<Database, "audit">(config.url, config.anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  const { data, error } = await auditClient
    .from("security_logs")
    .select("id")
    .eq("id", auditLogId);

  expect(error !== null || data.length === 0).toBe(true);
});

test("RLS hides a personal organization owned by another user", async () => {
  const config = readSupabaseConfig();
  const userAEmail = process.env.E2E_USER_A_EMAIL;
  const userAPassword = process.env.E2E_USER_A_PASSWORD;
  const userBEmail = process.env.E2E_USER_B_EMAIL;
  const userBPassword = process.env.E2E_USER_B_PASSWORD;
  test.skip(
    !config || !userAEmail || !userAPassword || !userBEmail || !userBPassword,
    "Configure Supabase URL/key and E2E_USER_A/B_EMAIL and E2E_USER_A/B_PASSWORD",
  );
  if (!config || !userAEmail || !userAPassword || !userBEmail || !userBPassword) {
    return;
  }

  const clientA = createPublicClient(config);
  const clientB = createPublicClient(config);
  const { error: signInAError } = await clientA.auth.signInWithPassword({
    email: userAEmail,
    password: userAPassword,
  });
  const { error: signInBError } = await clientB.auth.signInWithPassword({
    email: userBEmail,
    password: userBPassword,
  });
  expect(signInAError).toBeNull();
  expect(signInBError).toBeNull();

  const {
    data: { user: userB },
    error: userBError,
  } = await clientB.auth.getUser();
  expect(userBError).toBeNull();
  expect(userB).not.toBeNull();
  if (!userB) return;

  const ownWorkspace = await clientB
    .from("organizations")
    .select("name")
    .eq("owner_id", userB.id)
    .eq("is_personal", true)
    .maybeSingle();
  expect(ownWorkspace.error).toBeNull();
  expect(ownWorkspace.data).not.toBeNull();

  const foreignWorkspace = await clientA
    .from("organizations")
    .select("name")
    .eq("owner_id", userB.id)
    .eq("is_personal", true)
    .maybeSingle();
  expect(foreignWorkspace.error).toBeNull();
  expect(foreignWorkspace.data).toBeNull();
});