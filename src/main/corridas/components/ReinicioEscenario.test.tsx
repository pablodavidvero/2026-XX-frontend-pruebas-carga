import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import * as servicios from "../services/corridas.services";
import type { Escenario } from "../interfaces/corridas.interface";
import { ReinicioEscenario } from "./ReinicioEscenario";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("../services/corridas.services", async (importar) => ({
  ...(await importar<typeof servicios>()),
  reiniciarEscenario: vi.fn(),
}));

const escenario: Escenario = {
  id: "e",
  nombre: "E",
  descripcion: "",
  modulo: { id: "M", nombre: "Retiro voluntario" },
  variantes: [],
  opciones: [],
  mezclaPorDefecto: [],
  validacion: null,
  reinicioDisponible: true,
  estadoDisponible: false,
  reinicioManual: "Correr el script SQL.",
  ambientes: ["DE"],
};

const renderizar = (props: Partial<React.ComponentProps<typeof ReinicioEscenario>> = {}) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ReinicioEscenario escenario={escenario} ambiente="DE" nombreAmbiente="Desarrollo" {...props} />
    </QueryClientProvider>
  );

describe("ReinicioEscenario", () => {
  it("sin reinicio disponible muestra el procedimiento manual", () => {
    renderizar({ escenario: { ...escenario, reinicioDisponible: false } });
    expect(screen.getByText("Correr el script SQL.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /reiniciar escenario/i })).not.toBeInTheDocument();
  });

  it("sin ambiente el botón queda deshabilitado", () => {
    renderizar({ ambiente: null });
    expect(screen.getByRole("button", { name: /reiniciar escenario/i })).toBeDisabled();
  });

  it("pide confirmación y reinicia", async () => {
    vi.mocked(servicios.reiniciarEscenario).mockResolvedValue("El escenario se reinició.");
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: /reiniciar escenario/i }));
    expect(await screen.findByText(/listo para otra corrida en Desarrollo/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reiniciar" }));

    await waitFor(() =>
      expect(servicios.reiniciarEscenario).toHaveBeenCalledWith("e", "DE", { minutosInicio: -5, minutosFin: 120, conservarConvocatoria: false })
    );
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("El escenario se reinició."));
  });

  it("con el interruptor encendido conserva la convocatoria y oculta el período", async () => {
    vi.mocked(servicios.reiniciarEscenario).mockResolvedValue("Convocatoria 2026 sin cambios.");
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: /reiniciar escenario/i }));
    expect(await screen.findByLabelText("Minutos para la apertura")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("switch", { name: /conservar la convocatoria/i }));
    expect(screen.queryByLabelText("Minutos para la apertura")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reiniciar" }));

    await waitFor(() => expect(servicios.reiniciarEscenario).toHaveBeenCalledWith("e", "DE", expect.objectContaining({ conservarConvocatoria: true })));
  });

  it("no reinicia si el cierre no es posterior a la apertura", async () => {
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: /reiniciar escenario/i }));
    const cierre = await screen.findByLabelText("Minutos para el cierre");
    await userEvent.clear(cierre);
    await userEvent.type(cierre, "-10");
    await userEvent.click(screen.getByRole("button", { name: "Reiniciar" }));

    expect(await screen.findByText("El cierre debe ser posterior a la apertura.")).toBeInTheDocument();
    expect(servicios.reiniciarEscenario).not.toHaveBeenCalled();
  });

  it("avisa cuando el módulo rechaza el reinicio", async () => {
    vi.mocked(servicios.reiniciarEscenario).mockRejectedValue(new Error("falló"));
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: /reiniciar escenario/i }));
    await userEvent.click(await screen.findByRole("button", { name: "Reiniciar" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(servicios.MENSAJE_ERROR_GENERAL));
  });
});
