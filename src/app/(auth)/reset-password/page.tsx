import { AuthPanel } from "../../../components/auth/auth-panel";

export default function ResetPasswordPage() {
  return (
    <AuthPanel
      description="Elige una clave nueva de al menos 8 caracteres."
      eyebrow="Actualiza tu acceso"
      mode="reset"
      title="Nueva contraseña"
    />
  );
}