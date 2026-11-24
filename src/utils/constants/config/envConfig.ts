const texto = (valor: unknown): string => String(valor ?? "").trim();

/** Variables de ambiente de la herramienta (ver `.env.ejemplo`). */
export const ENV = {
  VITE_ENV: texto(import.meta.env.VITE_ENV),
  VITE_ENV_NOMBRE: texto(import.meta.env.VITE_ENV_NOMBRE) || "Desarrollo",
  VITE_ENV_BANNER_COLOR: texto(import.meta.env.VITE_ENV_BANNER_COLOR) || "#2E7D32",

  VITE_BACKEND_OAUTH: texto(import.meta.env.VITE_BACKEND_OAUTH),
  VITE_TAG_SYSTEM: texto(import.meta.env.VITE_TAG_SYSTEM),
  VITE_USER_OAUTH: texto(import.meta.env.VITE_USER_OAUTH),
  VITE_PASS_OAUTH: texto(import.meta.env.VITE_PASS_OAUTH),
  VITE_CRYPTO_KEY: texto(import.meta.env.VITE_CRYPTO_KEY),
  VITE_URL_RECOVERY_PASSWORD: texto(import.meta.env.VITE_URL_RECOVERY_PASSWORD),

  VITE_BACKEND_PRUEBAS_CARGA: texto(import.meta.env.VITE_BACKEND_PRUEBAS_CARGA),
  VITE_BACKEND_RRHH_PERFIL: texto(import.meta.env.VITE_BACKEND_RRHH_PERFIL),
  VITE_CDN_ADMINISTRATIVO: texto(import.meta.env.VITE_CDN_ADMINISTRATIVO),
};
