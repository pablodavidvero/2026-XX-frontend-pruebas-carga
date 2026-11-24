import CryptoJS from "crypto-js";
import { ENV } from "@/utils/constants/config/envConfig";

/**
 * Descifra el token que entrega el SSO (`CryptoJS.AES` con la frase
 * `VITE_CRYPTO_KEY` del portal) y lo devuelve como objeto.
 */
export const descifrarToken = <T>(cifrado: string, llave: string = ENV.VITE_CRYPTO_KEY): T => {
  if (!llave) throw new Error("VITE_CRYPTO_KEY no está definida en las variables de ambiente.");
  const texto = CryptoJS.AES.decrypt(cifrado, llave).toString(CryptoJS.enc.Utf8);
  if (!texto) throw new Error("No se pudo descifrar el token o la llave es incorrecta.");
  return JSON.parse(texto) as T;
};
