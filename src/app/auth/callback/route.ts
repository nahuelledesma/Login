import { NextResponse, type NextRequest } from "next/server";
import { getAbsoluteAppRedirect, getSafeAppPath } from "../../../lib/auth/redirects";
import { createClient } from "../../../lib/supabase/server";
import { authCallbackQuerySchema } from "../../../lib/validations/auth";

function searchParamsToRecord(
  searchParams: URLSearchParams,
): Record<string, string | string[]> {
  const values: Record<string, string | string[]> = {};

  for (const [name, value] of searchParams.entries()) {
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

function redirectToLogin() {
  return NextResponse.redirect(getAbsoluteAppRedirect("/login"));
}

export async function GET(request: NextRequest) {
  const parsed = authCallbackQuerySchema.safeParse(
    searchParamsToRecord(request.nextUrl.searchParams),
  );

  if (!parsed.success || parsed.data.error || !parsed.data.code) {
    return redirectToLogin();
  }

  const supabase = await createClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(
    parsed.data.code,
  );
  if (exchangeError) {
    return redirectToLogin();
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return redirectToLogin();
  }

  return NextResponse.redirect(
    getAbsoluteAppRedirect(getSafeAppPath(parsed.data.next ?? "/dashboard")),
  );
}