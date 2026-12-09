import { AuthPanel } from "../../../components/auth/auth-panel";

export default function RegisterPage() {
  return (
    <AuthPanel
      description="Crea tu cuenta para empezar a organizar tu espacio de trabajo."
      eyebrow="Un nuevo comienzo"
      mode="register"
      title="Crea tu cuenta"
    />
  );
}