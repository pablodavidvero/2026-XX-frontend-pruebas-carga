import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useSesion } from "../store/sesion.context";

/** Deja pasar solo con sesión; sin ella manda al acceso recordando de dónde venía. */
export const RequireAuth = ({ children }: Readonly<{ children: ReactNode }>) => {
  const { sesion } = useSesion();
  const location = useLocation();
  if (!sesion) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};
