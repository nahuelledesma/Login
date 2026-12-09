import { AuthPanel } from "../../../components/auth/auth-panel";

export default function ForgotPasswordPage() {
  return (
    <AuthPanel
      description="Te enviaremos instrucciones si el correo está asociado a una cuenta."
      eyebrow="Recuperación segura"
      mode="forgot"
      title="Recupera el acceso"
    />
  );
}