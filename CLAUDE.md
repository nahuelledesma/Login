# Reglas de seguridad

- Prohibido usar `any`. Para valores desconocidos, usar `unknown` y estrechar el tipo.
- Prohibido guardar tokens en `localStorage` o `sessionStorage`.
- Verificar sesiones en el servidor exclusivamente con `supabase.auth.getUser()`; no confiar en datos de sesión no verificados.
- Validar toda entrada externa o del usuario con esquemas Zod creados con `.strict()`, para rechazar campos no declarados.
- Prohibido usar `SELECT *`; cada consulta debe enumerar las columnas necesarias.
- Mantener cada componente por debajo de 200 líneas; extraer componentes o lógica cuando se alcance ese límite.