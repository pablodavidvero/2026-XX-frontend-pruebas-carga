import axios from "axios";
import { ENV } from "@/utils/constants/config/envConfig";
import { descifrarToken } from "@/utils/functions/crypto.function";
import type { Sesion } from "../store/sesion.store";

/*
 * Login en el SSO institucional, igual que el portal de Servicios MP:
 * POST {OAUTH}/user/token con grant_type=password y el token cifrado en la respuesta.
 */

interface RespuestaToken {
  valid: boolean;
  msg: string;
  token?: string;
}

/** Lo que se usa del token descifrado; el resto de campos no interesa aquí. */
interface TokenDescifrado {
  accessToken: string;
  accessTokenExpiresAt?: string;
  user?: {
    id?: string;
    username?: string;
    info?: { cui?: string; nombre?: string; name?: string; nombreCompleto?: string };
  };
}

/** Si el token no dice cuándo vence, se asume una jornada. */
const VIGENCIA_POR_DEFECTO_MS = 8 * 60 * 60 * 1000;

export const aSesion = (token: TokenDescifrado): Sesion => {
  const cui = String(token.user?.info?.cui ?? token.user?.id ?? "").trim();
  const nombre = String(token.user?.info?.nombreCompleto ?? token.user?.info?.nombre ?? token.user?.info?.name ?? token.user?.username ?? cui).trim();
  const vence = token.accessTokenExpiresAt ? new Date(token.accessTokenExpiresAt).getTime() : NaN;
  return {
    accessToken: token.accessToken,
    cui,
    nombre,
    vence: Number.isNaN(vence) ? Date.now() + VIGENCIA_POR_DEFECTO_MS : vence,
  };
};

export const iniciarSesionSso = async (usuario: string, clave: string): Promise<Sesion> => {
  const { data } = await axios.post<RespuestaToken>(
    `${ENV.VITE_BACKEND_OAUTH}/user/token`,
    new URLSearchParams({ username: usuario, password: clave, grant_type: "password" }),
    {
      headers: { system: ENV.VITE_TAG_SYSTEM, "Content-Type": "application/x-www-form-urlencoded" },
      auth: { username: ENV.VITE_USER_OAUTH, password: ENV.VITE_PASS_OAUTH },
      timeout: 30000,
    }
  );
  if (!data.valid || !data.token) throw new Error(data.msg || "No fue posible iniciar sesión.");
  return aSesion(descifrarToken<TokenDescifrado>(data.token));
};
