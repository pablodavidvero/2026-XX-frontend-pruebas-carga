import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Plantilla } from "@/features/layout/components/Plantilla";
import { CorridasPage } from "@/main/corridas/pages/CorridasPage";
import { DetalleCorridaPage } from "@/main/corridas/pages/DetalleCorridaPage";
import { NuevaCorridaPage } from "@/main/corridas/pages/NuevaCorridaPage";

/*
 * No hay ruta de acceso: `SesionSiampProvider` (App.tsx) muestra su login
 * mientras no haya sesión y solo entonces monta estas rutas.
 */
const conPlantilla = (pagina: React.ReactNode) => <Plantilla>{pagina}</Plantilla>;

export const AppRoutes = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={conPlantilla(<CorridasPage />)} />
      <Route path="/corridas/nueva" element={conPlantilla(<NuevaCorridaPage />)} />
      <Route path="/corridas/:id" element={conPlantilla(<DetalleCorridaPage />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);
