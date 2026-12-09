"use server";

import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";
import {
  getAuthCallbackRedirect,
  getSafeAppPath,
  getTrustedOAuthRedirect,
} from "../lib/auth/redirects";
import {
  googleSignInSchema,
  loginSchema,
  registrationSchema,
  resetPasswordSchema,
  updatePasswordSchema,
} from "../lib/validations/auth";

type AuthActionResult = {
  error?: string;
  message?: string;
};

const genericLoginError = "No se pudo iniciar sesión. Revisa tus datos e inténtalo de nuevo.";
const genericRegistrationMessage =
  "Si podemos completar el registro, recibirás un correo con los siguientes pasos.";
const genericResetMessage =
  "Si la dirección está asociada a una cuenta, recibirás instrucciones para recuperar la clave.";

function formDataToRecord(
  formData: FormData,
): Record<string, FormDataEntryValue | FormDataEntryValue[]> {
  const values: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};

  for (const [name, value] of formData.entries()) {
    if (name.startsWith("$ACTION_")) {
      continue;
    }

    const current = values[name];
    if (current === undefined) {
      values[name] = value;
    } else if (Array.isArray(current)) {
      values[name] = [...current, value];
    } else {
      values[name] = [current, value];
    }
  }

  return values;
}

export async function signInWithEmail(formData: FormData): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(formDataToRecord(formData));
  if (!parsed.success) {
    return { error: genericLoginError };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { error: genericLoginError };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { error: genericLoginError };
  }

  redirect(getSafeAppPath("/dashboard"));
}

export async function signUpWithEmail(
  formData: FormData,
): Promise<AuthActionResult> {
  const parsed = registrationSchema.safeParse(formDataToRecord(formData));
  if (!parsed.success) {
    return { error: "No se pudo completar el registro." };
  }

  const supabase = await createClient();
  await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.full_name },
      emailRedirectTo: getAuthCallbackRedirect("/dashboard"),
    },
  });

  return { message: genericRegistrationMessage };
}

export async function signInWithGoogle(
  formData: FormData,
): Promise<AuthActionResult> {
  const parsed = googleSignInSchema.safeParse(formDataToRecord(formData));
  if (!parsed.success) {
    return { error: "No se pudo iniciar el acceso con Google." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: getAuthCallbackRedirect("/dashboard"),
      queryParams: { prompt: "select_account" },
      skipBrowserRedirect: true,
    },
  });

  const oauthRedirect = error ? null : getTrustedOAuthRedirect(data.url);
  if (!oauthRedirect) {
    return { error: "No se pudo iniciar el acceso con Google." };
  }

  redirect(oauthRedirect);
}

export async function resetPassword(
  formData: FormData,
): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(formDataToRecord(formData));
  if (!parsed.success) {
    return { message: genericResetMessage };
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: getAuthCallbackRedirect("/reset-password"),
  });

  return { message: genericResetMessage };
}

export async function updatePassword(
  formData: FormData,
): Promise<AuthActionResult> {
  const parsed = updatePasswordSchema.safeParse(formDataToRecord(formData));
  if (!parsed.success) {
    return { error: "No se pudo actualizar la clave." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    redirect(getSafeAppPath("/login"));
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return { error: "No se pudo actualizar la clave." };
  }

  redirect(getSafeAppPath("/dashboard"));
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(getSafeAppPath("/login"));
}