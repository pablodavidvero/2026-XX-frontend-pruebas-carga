import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { useSesionSiamp } from "2026-47-sesion-react-siamp";
import { Plantilla } from "./Plantilla";

vi.mock("2026-47-sesion-react-siamp", () => ({ useSesionSiamp: vi.fn() }));

const sesionDePrueba = (extra: Partial<ReturnType<typeof useSesionSiamp>> = {}) =>
  ({
    identidad: { cui: "1", nip: "1", nombre: "Persona de Prueba", puesto: "", dependencia: "", idDependencia: null },
    foto: "",
    puedeCambiarRol: false,
    cambiarRol: vi.fn(),
    cerrarSesion: vi.fn(),
    ...extra,
  }) as unknown as ReturnType<typeof useSesionSiamp>;

const renderizar = () =>
  render(
    <MemoryRouter>
      <Plantilla>
        <p>Contenido</p>
      </Plantilla>
    </MemoryRouter>
  );

describe("Plantilla", () => {
  it("muestra la marca, el ambiente, el nombre de la persona y el contenido", () => {
    vi.mocked(useSesionSiamp).mockReturnValue(sesionDePrueba());
    renderizar();
    expect(screen.getByText("Contenido")).toBeInTheDocument();
    expect(screen.getByText("Pruebas de carga")).toBeInTheDocument();
    expect(screen.getByText("No es producción")).toBeInTheDocument();
    expect(screen.getByText("Persona de Prueba")).toBeInTheDocument();
  });

  it("cerrar sesión se lo pide al paquete de sesión", async () => {
    const sesion = sesionDePrueba();
    vi.mocked(useSesionSiamp).mockReturnValue(sesion);
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: /opciones de usuario/i }));
    await userEvent.click(await screen.findByText("Cerrar sesión"));
    expect(sesion.cerrarSesion).toHaveBeenCalledTimes(1);
  });

  it("con más de un rol ofrece cambiarlo", async () => {
    const sesion = sesionDePrueba({ puedeCambiarRol: true });
    vi.mocked(useSesionSiamp).mockReturnValue(sesion);
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: /opciones de usuario/i }));
    await userEvent.click(await screen.findByText("Cambiar rol"));
    expect(sesion.cambiarRol).toHaveBeenCalledTimes(1);
  });

  it("con un solo rol no ofrece cambiarlo", async () => {
    vi.mocked(useSesionSiamp).mockReturnValue(sesionDePrueba());
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: /opciones de usuario/i }));
    await screen.findByText("Cerrar sesión");
    expect(screen.queryByText("Cambiar rol")).not.toBeInTheDocument();
  });
});
