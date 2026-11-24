import { ENV } from "@/utils/constants/config/envConfig";

/** La herramienta nunca corre en producción; el aviso de ambiente se muestra siempre. */
export const getNombreAmbiente = (): string => ENV.VITE_ENV_NOMBRE;

export const getColorBarraAmbiente = (): string => ENV.VITE_ENV_BANNER_COLOR;
