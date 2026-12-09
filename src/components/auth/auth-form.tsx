"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  updatePassword,
} from "../../actions/auth";

export type AuthFormMode = "login" | "register" | "forgot" | "reset";

type AuthFormState = {
  error?: string;
  message?: string;
};

const initialState: AuthFormState = {};

export function AuthForm({ mode }: { mode: AuthFormMode }) {
  const [state, formAction, pending] = useActionState(
    async (_previousState: AuthFormState, formData: FormData) => {
      switch (mode) {
        case "login":
          return signInWithEmail(formData);
        case "register":
          return signUpWithEmail(formData);
        case "forgot":
          return resetPassword(formData);
        case "reset":
          return updatePassword(formData);
      }
    },
    initialState,
  );
  const [googleState, googleAction, googlePending] = useActionState(
    async (_previousState: AuthFormState, formData: FormData) =>
      signInWithGoogle(formData),
    initialState,
  );

  const canUseGoogle = mode === "login" || mode === "register";
  const passwordMode = mode === "login" || mode === "register" || mode === "reset";

  return (
    <div className="auth-form-stack">
      {canUseGoogle && (
        <>
          <form action={googleAction}>
            <button
              className="auth-google-button"
              disabled={googlePending}
              type="submit"
            >
              <span aria-hidden="true" className="google-mark">
                G
              </span>
              {googlePending ? "Conectando..." : "Continuar con Google"}
            </button>
          </form>
          {googleState.error && (
            <p className="auth-message" role="alert">
              {googleState.error}
            </p>
          )}
          <div aria-hidden="true" className="auth-divider">
            o con correo electrónico
          </div>
        </>
      )}

      <form action={formAction} className="auth-form">
        {mode === "register" && (
          <label className="auth-field">
            <span className="auth-field-label">Nombre completo</span>
            <input
              autoComplete="name"
              className="auth-input"
              maxLength={60}
              minLength={2}
              name="full_name"
              placeholder="Tu nombre completo"
              required
              type="text"
            />
          </label>
        )}

        {(mode === "login" || mode === "register" || mode === "forgot") && (
          <label className="auth-field">
            <span className="auth-field-label">Email</span>
            <input
              autoComplete="email"
              className="auth-input"
              name="email"
              placeholder="nombre@ejemplo.com"
              required
              type="email"
            />
          </label>
        )}

        {passwordMode && (
          <label className="auth-field">
            <span className="auth-label-row">
              <span>{mode === "reset" ? "Nueva clave" : "Contraseña"}</span>
              {mode === "login" && (
                <Link className="auth-link" href="/forgot-password">
                  ¿La olvidaste?
                </Link>
              )}
            </span>
            <input
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="auth-input"
              minLength={mode === "login" ? 1 : 8}
              name="password"
              placeholder={mode === "login" ? "Tu contraseña" : "Mínimo 8 caracteres"}
              required
              type="password"
            />
          </label>
        )}

        {mode === "reset" && (
          <label className="auth-field">
            <span className="auth-field-label">Confirmar clave</span>
            <input
              autoComplete="new-password"
              className="auth-input"
              minLength={8}
              name="confirmPassword"
              placeholder="Repite la nueva clave"
              required
              type="password"
            />
          </label>
        )}

        {state.error && (
          <p
            className="auth-message"
            data-testid={mode === "login" ? "login-error" : undefined}
            role="alert"
          >
            {state.error}
          </p>
        )}
        {state.message && (
          <p aria-live="polite" className="auth-message auth-message-success" role="status">
            {state.message}
          </p>
        )}

        <button className="auth-submit" disabled={pending} type="submit">
          {pending ? "Procesando..." : submitLabel(mode)}
        </button>
      </form>

      <p className="auth-switch">{switchPrompt(mode)}</p>
    </div>
  );
}

function submitLabel(mode: AuthFormMode) {
  switch (mode) {
    case "login":
      return "Iniciar sesión";
    case "register":
      return "Crear cuenta";
    case "forgot":
      return "Enviar instrucciones";
    case "reset":
      return "Guardar nueva clave";
  }
}

function switchPrompt(mode: AuthFormMode) {
  switch (mode) {
    case "login":
      return (
        <>
          ¿Aún no tienes cuenta? <Link className="auth-link" href="/register">Crear cuenta</Link>
        </>
      );
    case "register":
      return (
        <>
          ¿Ya tienes cuenta? <Link className="auth-link" href="/login">Inicia sesión</Link>
        </>
      );
    case "forgot":
    case "reset":
      return <Link className="auth-link" href="/login">Volver a iniciar sesión</Link>;
  }
}