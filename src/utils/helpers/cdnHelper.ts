import { ENV } from "@/utils/constants/config/envConfig";
import { sinBarraFinal } from "@/utils/functions/url";

/*
 * Imágenes institucionales servidas por el CDN administrativo. Los logotipos no
 * se copian al repositorio: viven en el CDN y se referencian por URL. El
 * catálogo está en el Storybook de `2026-40-ui-react-siamp`, en "Recursos visuales".
 */

const BASE_CDN = sinBarraFinal(ENV.VITE_CDN_ADMINISTRATIVO);

export const urlCdn = (ruta: string): string => `${BASE_CDN}${ruta}`;

/** Logotipo oficial vectorial para fondo claro: marca de la barra superior. */
export const LOGO_MP_OFICIAL = urlCdn("/images/logo/mp-logo-oficial.svg");

/**
 * Los logotipos "principal" vienen sobre un lienzo de 1920 x 1080 con el dibujo
 * centrado; este fragmento SVG los recorta al dibujo.
 */
const RECORTE_LOGO_PRINCIPAL = "#svgView(viewBox(560,191,800,697))";

/** Logotipo vertical duotono para fondo oscuro: la página de acceso. */
export const LOGO_MP_PRINCIPAL_DUOTONO = urlCdn("/images/logo/logo-principal-duotono.svg") + RECORTE_LOGO_PRINCIPAL;
