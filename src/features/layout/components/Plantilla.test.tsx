import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { guardarSesion, leerSesion } from "@/features/auth/store/sesion.store";
import { SesionProvider } from "@/features/auth/store/SesionProvider";
import { Plantilla } from "./Plantilla";

const renderizar = (ruta = "/") =>
  render(
    <SesionProvider>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/login" element={<p>Acceso</p>} />
          <Route
            path="/"
            element={
              <RequireAuth>
                <Plantilla>
                  <p>Contenido</p>
                </Plantilla>
              </RequireAuth>
            }
          />
        </Routes>
      </MemoryRouter>
    </SesionProvider>
  );

describe("Plantilla y RequireAuth", () => {
  it("sin sesión manda al acceso", () => {
    renderizar();
    expect(screen.getByText("Acceso")).toBeInTheDocument();
    expect(screen.queryByText("Contenido")).not.toBeInTheDocument();
  });

  it("con sesión muestra la marca, el ambiente, el nombre y el contenido", () => {
    guardarSesion({ accessToken: "tok", cui: "1", nombre: "Persona de Prueba", vence: Date.now() + 1000 });
    renderizar();
    expect(screen.getByText("Contenido")).toBeInTheDocument();
    expect(screen.getByText("Pruebas de carga")).toBeInTheDocument();
    expect(screen.getByText("No es producción")).toBeInTheDocument();
    expect(screen.getByText("Persona de Prueba")).toBeInTheDocument();
  });

  it("cerrar sesión borra la sesión y vuelve al acceso", async () => {
    guardarSesion({ accessToken: "tok", cui: "1", nombre: "Persona de Prueba", vence: Date.now() + 1000 });
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: /opciones de usuario/i }));
    await userEvent.click(await screen.findByText("Cerrar sesión"));
    expect(await screen.findByText("Acceso")).toBeInTheDocument();
    expect(leerSesion()).toBeNull();
  });
});
