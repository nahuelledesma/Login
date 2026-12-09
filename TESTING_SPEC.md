# Especificación de pruebas

## Unitarias: Vitest

`npm test` valida los esquemas estrictos de registro y login, incluido el nombre completo: normalización con trim, límites de longitud, rechazo de controles, etiquetas HTML/XSS, payloads SQL, emails gigantes y campos no declarados como `role: "admin"`.

## Integración: Playwright

`npm run test:e2e` ejecuta `tests/security.spec.ts` y cubre estos contratos:

- Tras iniciar sesión correctamente, no hay tokens ni claves de sesión de Supabase en `localStorage`.
- `/dashboard` redirige a `/login` cuando no hay sesión.
- El formulario de `/login` muestra el mismo mensaje genérico ante un correo registrado con contraseña incorrecta y un correo inexistente. El formulario usa las etiquetas `Email`, `Contraseña`, el botón `Iniciar sesión` y el atributo `data-testid="login-error"`.
- El parámetro `redirect=https://evil.com` no cambia el origen del navegador al enviar el formulario.
- Un cliente anónimo no puede leer una fila fixture de `audit.security_logs`.
- Una cuenta autenticada no puede leer el workspace personal de una segunda cuenta mediante RLS.

Playwright inicia `npm run dev` automáticamente. Los tests que requieren servicios externos se marcan como omitidos cuando falta su configuración.

## Variables para Playwright

Las pruebas de login aceptan estas variables desde el entorno del proceso:

- `E2E_LOGIN_EMAIL` y `E2E_LOGIN_PASSWORD`: cuenta válida para el caso de login correcto.
- `E2E_UNKNOWN_EMAIL`: dirección que no corresponde a una cuenta.
- `E2E_INVALID_PASSWORD`: contraseña incorrecta común para ambos casos anti-enumeración; si falta, se usa una contraseña de prueba inválida.
- `E2E_USER_A_EMAIL` y `E2E_USER_A_PASSWORD`: primera cuenta de prueba RLS.
- `E2E_USER_B_EMAIL` y `E2E_USER_B_PASSWORD`: segunda cuenta de prueba; debe tener un workspace personal existente.
- `E2E_AUDIT_LOG_ID`: ID de una fila existente de `audit.security_logs` que el cliente anónimo no debe poder leer.
- `PLAYWRIGHT_BASE_URL`: URL alternativa si la aplicación ya está levantada fuera de Playwright.

Los tests de seguridad requieren `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Las cuentas de pruebas y los fixtures deben ser exclusivos para testing.

Usar únicamente cuentas y datos de prueba. Nunca usar una clave `service_role`; tanto las pruebas de auditoría como las de RLS usan la clave pública anon y sesiones de usuario.