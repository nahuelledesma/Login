export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Nexo",
  description:
    process.env.NEXT_PUBLIC_APP_DESCRIPTION?.trim() ||
    "Acceso seguro a la plataforma",
};