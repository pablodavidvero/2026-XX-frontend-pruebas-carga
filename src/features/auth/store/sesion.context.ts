import { createContext, useContext } from "react";
import type { Sesion } from "./sesion.store";

export interface ContextoSesion {
  sesion: Sesion | null;
  iniciar: (sesion: Sesion) => void;
  cerrar: () => void;
}

export const SesionContext = createContext<ContextoSesion | null>(null);

export const useSesion = (): ContextoSesion => {
  const contexto = useContext(SesionContext);
  if (!contexto) throw new Error("useSesion debe usarse dentro de SesionProvider.");
  return contexto;
};
