import { useCallback, useMemo, useState, type ReactNode } from "react";
import { SesionContext } from "./sesion.context";
import { borrarSesion, guardarSesion, leerSesion, type Sesion } from "./sesion.store";

/** Expone la sesión guardada a las pantallas; `useSesion` (sesion.context.ts) la lee. */
export const SesionProvider = ({ children }: Readonly<{ children: ReactNode }>) => {
  const [sesion, setSesion] = useState<Sesion | null>(leerSesion);

  const iniciar = useCallback((nueva: Sesion) => {
    guardarSesion(nueva);
    setSesion(nueva);
  }, []);

  const cerrar = useCallback(() => {
    borrarSesion();
    setSesion(null);
  }, []);

  const valor = useMemo(() => ({ sesion, iniciar, cerrar }), [sesion, iniciar, cerrar]);
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
};
