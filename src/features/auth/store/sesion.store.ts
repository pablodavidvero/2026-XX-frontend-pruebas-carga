/*
 * Sesión de quien usa la herramienta: el token del SSO y su identidad. Se
 * guarda en localStorage para sobrevivir a una recarga; el contexto de React
 * (`SesionProvider`) la expone a las pantallas.
 */

export interface Sesion {
  accessToken: string;
  cui: string;
  nombre: string;
  /** Momento en que vence el token, en milisegundos desde época. */
  vence: number;
}

const CLAVE = "pruebas-carga:sesion";

const esSesion = (valor: unknown): valor is Sesion =>
  typeof valor === "object" &&
  valor !== null &&
  typeof (valor as Sesion).accessToken === "string" &&
  typeof (valor as Sesion).cui === "string" &&
  typeof (valor as Sesion).vence === "number";

/** La sesión guardada, si existe y no venció. */
export const leerSesion = (): Sesion | null => {
  try {
    const texto = localStorage.getItem(CLAVE);
    if (!texto) return null;
    const sesion: unknown = JSON.parse(texto);
    if (!esSesion(sesion) || sesion.vence <= Date.now()) {
      localStorage.removeItem(CLAVE);
      return null;
    }
    return sesion;
  } catch {
    return null;
  }
};

export const guardarSesion = (sesion: Sesion): void => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
  } catch {
    // Sin almacenamiento (modo privado, cuota): la sesión vive solo en memoria.
  }
};

export const borrarSesion = (): void => {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    // Nada que borrar.
  }
};
