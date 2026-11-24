import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as servicios from "../services/corridas.services";
import type { Escenario, EstadoModulo } from "../interfaces/corridas.interface";
import { EstadoEscenario } from "./EstadoEscenario";

vi.mock("../services/corridas.services", async (importar) => ({
  ...(await importar<typeof servicios>()),
  obtenerEstadoEscenario: vi.fn(),
}));

const escenario: Escenario = {
  id: "retiro-voluntario-registro",
  nombre: "Registro",
  descripcion: "",
  modulo: { id: "RETIRO_VOLUNTARIO", nombre: "Retiro voluntario" },
  variantes: [],
  opciones: [],
  mezclaPorDefecto: [],
  validacion: null,
  reinicioDisponible: true,
  reinicioManual: null,
  estadoDisponible: true,
  ambientes: ["DE"],
};

const estado = (cambios: Partial<EstadoModulo> = {}): EstadoModulo => ({
  titulo: "Convocatoria de Retiro voluntario",
  situacion: { codigo: "RECIBIENDO", texto: "Recibiendo solicitudes", tono: "exito" },
  listoParaCorrida: true,
  consultadoEn: "2026-11-24T10:00:00",
  detalles: [
    { etiqueta: "Convocatoria", valor: "Convocatoria 2026 (En proceso)" },
    { etiqueta: "Cierra en", valor: "2 horas" },
  ],
  ...cambios,
});

const renderizar = (props: Partial<{ escenario: Escenario; ambiente: string | null }> = {}) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <EstadoEscenario escenario={props.escenario ?? escenario} ambiente={"ambiente" in props ? props.ambiente! : "DE"} />
    </QueryClientProvider>
  );

describe("EstadoEscenario", () => {
  it("muestra la situación, el título y los detalles que informa el módulo", async () => {
    vi.mocked(servicios.obtenerEstadoEscenario).mockResolvedValue(estado());
    renderizar();
    expect(await screen.findByText("Recibiendo solicitudes")).toBeInTheDocument();
    expect(screen.getByText("Convocatoria de Retiro voluntario")).toBeInTheDocument();
    expect(screen.getByText("Convocatoria 2026 (En proceso)")).toBeInTheDocument();
    expect(screen.getByText("2 horas")).toBeInTheDocument();
    expect(screen.queryByText(/Reinicie el escenario/)).not.toBeInTheDocument();
    expect(servicios.obtenerEstadoEscenario).toHaveBeenCalledWith("retiro-voluntario-registro", "DE");
  });

  it("avisa cuando el módulo no está listo para la corrida", async () => {
    vi.mocked(servicios.obtenerEstadoEscenario).mockResolvedValue(
      estado({ situacion: { codigo: "CERRADA", texto: "Cerrada", tono: "alerta" }, listoParaCorrida: false })
    );
    renderizar();
    expect(await screen.findByText("Cerrada")).toBeInTheDocument();
    expect(screen.getByText(/Reinicie el escenario antes de lanzar la corrida/)).toBeInTheDocument();
  });

  it("sin ambiente no consulta y lo pide; sin consulta en el módulo lo informa", () => {
    renderizar({ ambiente: null });
    expect(screen.getByText(/Elija un ambiente/)).toBeInTheDocument();
    renderizar({ escenario: { ...escenario, estadoDisponible: false } });
    expect(screen.getByText(/todavía no expone la consulta de su estado/)).toBeInTheDocument();
    expect(servicios.obtenerEstadoEscenario).not.toHaveBeenCalled();
  });

  it("muestra el error del backend y permite reintentar", async () => {
    vi.mocked(servicios.obtenerEstadoEscenario).mockRejectedValueOnce(new Error("sin red")).mockResolvedValueOnce(estado());
    renderizar();
    expect(await screen.findByText(servicios.MENSAJE_ERROR_GENERAL)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Reintentar/ }));
    expect(await screen.findByText("Recibiendo solicitudes")).toBeInTheDocument();
  });

  it("vuelve a consultar al pulsar Actualizar", async () => {
    vi.mocked(servicios.obtenerEstadoEscenario).mockResolvedValue(estado());
    renderizar();
    await screen.findByText("Recibiendo solicitudes");
    await userEvent.click(screen.getByRole("button", { name: /Actualizar/ }));
    expect(servicios.obtenerEstadoEscenario).toHaveBeenCalledTimes(2);
  });
});
