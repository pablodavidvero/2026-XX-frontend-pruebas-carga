/** Milisegundos como segundos con un decimal: "12.3 s". */
export const segundos = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

/** Milisegundos redondeados: "412 ms". */
export const milisegundos = (ms: number): string => `${Math.round(ms)} ms`;

/** Bytes legibles: "820 B", "300.0 KB"; vacío si no aplica. */
export const tamano = (bytes: number | null | undefined): string => {
  if (bytes === null || bytes === undefined) return "";
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
};

/** Fecha y hora ISO en hora local, "24/11/2026 10:39". */
export const fechaHora = (iso: string | null): string => {
  if (!iso) return "";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

/** Duración entre dos fechas ISO, en segundos legibles; vacío si falta alguna. */
export const duracion = (inicio: string, fin: string | null): string => {
  if (!fin) return "";
  return segundos(new Date(fin).getTime() - new Date(inicio).getTime());
};

/** Porcentaje entero de `parte` sobre `total`; 0 si no hay total. */
export const porcentaje = (parte: number, total: number): number => (total > 0 ? Math.round((parte / total) * 100) : 0);
