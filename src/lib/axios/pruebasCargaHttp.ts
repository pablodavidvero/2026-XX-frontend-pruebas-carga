import { crearHttpConSesion } from "2026-47-sesion-react-siamp";
import { ENV } from "@/utils/constants/config/envConfig";
import { sinBarraFinal } from "@/utils/functions/url";

/**
 * Cliente de `2026-XX-back-pruebas-carga`. `VITE_BACKEND_PRUEBAS_CARGA` es solo
 * el origen; aquí se agrega el prefijo del microservicio.
 */
export const basePruebasCarga = (origen: string = ENV.VITE_BACKEND_PRUEBAS_CARGA): string =>
  `${sinBarraFinal(origen)}/pruebas-carga`;

/*
 * El paquete de sesión pone en cada petición el Bearer leído del almacén, el
 * `system` del emisor del token, el `cui` de su propietario y el `rol`; ante un
 * 401 renueva o pide la contraseña y reintenta una vez.
 */
export const pruebasCargaHttp = crearHttpConSesion({
  tagModulo: ENV.VITE_TAG_SYSTEM,
  baseURL: basePruebasCarga(),
  timeout: 30000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

export default pruebasCargaHttp;
