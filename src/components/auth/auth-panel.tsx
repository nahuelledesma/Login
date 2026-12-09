import type { AuthFormMode } from "./auth-form";
import { AuthForm } from "./auth-form";

type AuthPanelProps = {
  description: string;
  eyebrow: string;
  mode: AuthFormMode;
  title: string;
};

export function AuthPanel({
  description,
  eyebrow,
  mode,
  title,
}: AuthPanelProps) {
  return (
    <div className="auth-main-inner">
      <p className="auth-eyebrow">{eyebrow}</p>
      <h1 className="auth-title">{title}</h1>
      <p className="auth-description">{description}</p>
      <AuthForm mode={mode} />
    </div>
  );
}