import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main aria-busy="true" className="route-loading">
          Cargando tu espacio...
        </main>
      }
    >
      <HomeRedirect />
    </Suspense>
  );
}

async function HomeRedirect(): Promise<never> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return redirect(user ? "/dashboard" : "/login");
}