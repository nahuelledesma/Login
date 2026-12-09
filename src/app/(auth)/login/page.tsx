import { AuthPanel } from "../../../components/auth/auth-panel";

export default function LoginPage() {
  return (
    <AuthPanel
      description="Usa tu correo y contraseña para acceder a tu espacio."
      eyebrow="Qué bueno verte de nuevo"
      mode="login"
      title="Inicia sesión"
    />
  );
}