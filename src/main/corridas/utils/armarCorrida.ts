import type { Escenario, NuevaCorrida, OpcionEscenario, Opciones } from "../interfaces/corridas.interface";

/** Valores por defecto de la corrida, los mismos del backend. */
export const POR_DEFECTO = { rampaSegundos: 0, pausaMinMs: 2000, pausaMaxMs: 8000 };

export const enteroONada = (texto: string): number | undefined => {
  const numero = Number.parseInt(texto, 10);
  return Number.isNaN(numero) ? undefined : numero;
};

/** Lo escrito para una opción, convertido a su tipo; si no se puede, su valor por defecto. */
const valorDeOpcion = (opcion: OpcionEscenario, texto: string | undefined): string | number | boolean => {
  if (texto === undefined) return opcion.porDefecto;
  if (opcion.tipo === "booleano") return texto === "true";
  if (opcion.tipo === "numero") {
    const numero = Number(texto);
    return Number.isNaN(numero) ? opcion.porDefecto : numero;
  }
  return texto;
};

export interface CamposCorrida {
  cantidadUsuarios: string;
  rampaSegundos: string;
  pausaMinMs: string;
  pausaMaxMs: string;
}

/** Arma el cuerpo de la petición a partir de lo escrito en pantalla. */
export const armarCorrida = (
  escenario: Escenario,
  ambiente: string,
  campos: CamposCorrida,
  pesos: Record<string, string>,
  opciones: Record<string, string>
): NuevaCorrida => ({
  escenario: escenario.id,
  ambiente,
  cantidadUsuarios: enteroONada(campos.cantidadUsuarios),
  mezcla: escenario.variantes.map((v) => ({ variante: v.id, peso: enteroONada(pesos[v.id]) ?? 0 })),
  rampaSegundos: enteroONada(campos.rampaSegundos) ?? POR_DEFECTO.rampaSegundos,
  pausaMinMs: enteroONada(campos.pausaMinMs) ?? POR_DEFECTO.pausaMinMs,
  pausaMaxMs: enteroONada(campos.pausaMaxMs) ?? POR_DEFECTO.pausaMaxMs,
  opciones: Object.fromEntries(escenario.opciones.map((o) => [o.id, valorDeOpcion(o, opciones[o.id])])) as Opciones,
});
