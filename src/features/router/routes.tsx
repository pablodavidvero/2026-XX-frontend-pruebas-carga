import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import LoginPage from "@/features/auth/pages/LoginPage";
import { useSesion } from "@/features/auth/store/sesion.context";
import { Plantilla } from "@/features/layout/components/Plantilla";
import { CorridasPage } from "@/main/corridas/pages/CorridasPage";
import { DetalleCorridaPage } from "@/main/corridas/pages/DetalleCorridaPage";
import { NuevaCorridaPage } from "@/main/corridas/pages/NuevaCorridaPage";

/** Con sesión, el acceso manda al inicio. */
const Acceso = () => {
  const { sesion } = useSesion();
  return sesion ? <Navigate to="/" replace /> : <LoginPage />;
};

const conSesion = (pagina: React.ReactNode) => (
  <RequireAuth>
    <Plantilla>{pagina}</Plantilla>
  </RequireAuth>
);

export const AppRoutes = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Acceso />} />
      <Route path="/" element={conSesion(<CorridasPage />)} />
      <Route path="/corridas/nueva" element={conSesion(<NuevaCorridaPage />)} />
      <Route path="/corridas/:id" element={conSesion(<DetalleCorridaPage />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);
