import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { borrarSesion, leerSesion } from "@/features/auth/store/sesion.store";
import { ENV } from "@/utils/constants/config/envConfig";
import { sinBarraFinal } from "@/utils/functions/url";

/**
 * Cliente de `2026-XX-back-pruebas-carga`. `VITE_BACKEND_PRUEBAS_CARGA` es solo
 * el origen; aquí se agrega el prefijo del microservicio.
 */
export const basePruebasCarga = (origen: string = ENV.VITE_BACKEND_PRUEBAS_CARGA): string =>
  `${sinBarraFinal(origen)}/pruebas-carga`;

/** Bearer de la sesión, `system` y `cui`, como manda el portal a sus backends. */
export const aplicarSesion = (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  const sesion = leerSesion();
  const headers = AxiosHeaders.from(config.headers);
  headers.set("Authorization", sesion ? `Bearer ${sesion.accessToken}` : "");
  if (ENV.VITE_TAG_SYSTEM) headers.set("system", ENV.VITE_TAG_SYSTEM);
  headers.set("cui", sesion?.cui ?? "");
  config.headers = headers;
  return config;
};

export const pruebasCargaHttp = axios.create({
  baseURL: basePruebasCarga(),
  timeout: 30000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

pruebasCargaHttp.interceptors.request.use(aplicarSesion);

// Sesión vencida o inválida: se cierra y se vuelve al acceso.
pruebasCargaHttp.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      borrarSesion();
      if (globalThis.location.pathname !== "/login") globalThis.location.assign("/login");
    }
    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  }
);

export default pruebasCargaHttp;
