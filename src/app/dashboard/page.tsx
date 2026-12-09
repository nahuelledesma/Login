import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { signOut } from "../../actions/auth";
import { createClient } from "../../lib/supabase/server";
import { redirect } from "next/navigation";
import { siteConfig } from "../../config/site";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main aria-busy="true" className="dashboard-main">
          Cargando tu espacio personal...
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [profileResult, workspaceResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .limit(1)
      .maybeSingle(),
    supabase
      .from("organizations")
      .select("name")
      .eq("owner_id", user.id)
      .eq("is_personal", true)
      .limit(1)
      .maybeSingle(),
  ]);

  if (profileResult.error) {
    throw new Error(
      `No se pudo cargar el perfil: ${profileResult.error.message}`,
    );
  }

  if (workspaceResult.error) {
    throw new Error(
      `No se pudo cargar el workspace personal: ${workspaceResult.error.message}`,
    );
  }

  const displayName = profileResult.data?.full_name?.trim();
  const workspaceName = workspaceResult.data?.name?.trim();

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <Link
          aria-label={`${siteConfig.name}, inicio`}
          className="brand-lockup"
          href="/"
        >
          <span aria-hidden="true" className="brand-symbol">
            {siteConfig.name.charAt(0).toUpperCase()}
          </span>
          <span>{siteConfig.name}</span>
        </Link>
        <form action={signOut}>
          <button className="dashboard-signout" type="submit">
            Cerrar sesión
          </button>
        </form>
      </header>

      <main className="dashboard-main">
        <p className="dashboard-kicker">ESPACIO PERSONAL</p>
        <h1 className="dashboard-title">
          Hola{displayName ? `, ${displayName}` : ""}.
        </h1>
        <p className="dashboard-intro">
          {siteConfig.description}
        </p>

        <section aria-labelledby="workspace-heading" className="workspace-row">
          <span aria-hidden="true" className="workspace-mark">
            {siteConfig.name.charAt(0).toUpperCase()}
          </span>
          <div className="workspace-copy">
            <p className="workspace-label">WORKSPACE PERSONAL</p>
            <h2 className="workspace-name" id="workspace-heading">
              {workspaceName || "No se encontró un workspace personal"}
            </h2>
          </div>
          <span className="workspace-status">Personal</span>
        </section>

        <section aria-label="Cuenta" className="account-row">
          <p className="account-label">EMAIL DE LA CUENTA</p>
          <p className="account-email">{user.email ?? "Email no disponible"}</p>
        </section>
      </main>
    </div>
  );
}