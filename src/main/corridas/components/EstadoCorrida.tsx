import { Insignia, type InsigniaTono } from "2026-40-ui-react-siamp";
import type { EstadoCorrida as Estado } from "../interfaces/corridas.interface";

const PRESENTACION: Record<Estado, { texto: string; tono: InsigniaTono; pulso?: boolean }> = {
  EN_CURSO: { texto: "En curso", tono: "info", pulso: true },
  TERMINADA: { texto: "Terminada", tono: "exito" },
  FALLIDA: { texto: "Fallida", tono: "error" },
};

/** Estado de una corrida como insignia de la librería. */
export const EstadoCorrida = ({ estado }: Readonly<{ estado: Estado }>) => {
  const { texto, tono, pulso } = PRESENTACION[estado];
  return (
    <Insignia tono={tono} pulso={pulso}>
      {texto}
    </Insignia>
  );
};
