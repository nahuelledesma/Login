import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "../../config/site";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-layout min-h-svh">
      <aside className="auth-aside">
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

        <div className="auth-aside-copy">
          <p className="auth-aside-kicker">TU ESPACIO DE TRABAJO</p>
          <h2 className="auth-aside-title">
            Un lugar para
            <br />
            <em>avanzar.</em>
          </h2>
          <p className="auth-aside-description">
            {siteConfig.description}
          </p>
        </div>

        <div className="auth-aside-footer">
          <span aria-hidden="true" className="status-dot" />
          Sesión protegida
        </div>
      </aside>
      <section className="auth-main">{children}</section>
    </main>
  );
}