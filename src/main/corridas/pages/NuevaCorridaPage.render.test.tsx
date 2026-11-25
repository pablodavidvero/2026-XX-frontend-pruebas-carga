import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import * as servicios from "../services/corridas.services";
import type { Ambiente, Escenario } from "../interfaces/corridas.interface";
import { NuevaCorridaPage } from "./NuevaCorridaPage";

vi.mock("../services/corridas.services", async (importar) => ({
  ...(await importar<typeof servicios>()),
  listarEscenarios: vi.fn(),
  listarAmbientes: vi.fn(),
  iniciarCorrida: vi.fn(),
  obtenerEstadoEscenario: vi.fn(),
}));

const escenario: Escenario = {
  id: "retiro-voluntario-registro",
  nombre: "Registro de solicitudes",
  descripcion: "Cada usuario registra su solicitud.",
  modulo: { id: "RETIRO_VOLUNTARIO", nombre: "Retiro voluntario" },
  variantes: [
    { id: "DIRECTO", nombre: "Directo", descripcion: "Registra a la primera.", pesoPorDefecto: 60 },
    { id: "DOBLE_ENVIO", nombre: "Doble envío", descripcion: "Dos envíos a la vez.", pesoPorDefecto: 40 },
  ],
  opciones: [{ id: "tamanoPdfKb", nombre: "Tamaño del PDF (KB)", descripcion: "Máximo 5120.", tipo: "numero", porDefecto: 300 }],
  mezclaPorDefecto: [{ variante: "DIRECTO", peso: 60 }, { variante: "DOBLE_ENVIO", peso: 40 }],
  validacion: null,
  reinicioDisponible: false,
  estadoDisponible: false,
  reinicioManual: "Correr el script de reinicio.",
  ambientes: ["DE"],
};

const ambientes: Ambiente[] = [
  { id: "DE", nombre: "Desarrollo", urlOauth: "https://sso-de.mp.gob.gt/oauth", modulos: [], usuariosPrueba: 30 },
  { id: "ST", nombre: "Staging", urlOauth: "https://sso-st.mp.gob.gt/oauth", modulos: [], usuariosPrueba: 30 },
];

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={["/corridas/nueva"]}>
        <Routes>
          <Route path="/corridas/nueva" element={<NuevaCorridaPage />} />
          <Route path="/corridas/:id" element={<p>Detalle</p>} />
          <Route path="/" element={<p>Lista</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );

describe("NuevaCorridaPage", () => {
  beforeEach(() => {
    vi.mocked(servicios.listarEscenarios).mockResolvedValue([escenario]);
    vi.mocked(servicios.listarAmbientes).mockResolvedValue(ambientes);
  });

  it("con un solo escenario lo elige, carga su mezcla, sus opciones y el reinicio manual", async () => {
    renderizar();
    expect(await screen.findByText("Cada usuario registra su solicitud.")).toBeInTheDocument();
    expect(screen.getByLabelText("Peso de Directo")).toHaveValue("60");
    expect(screen.getByLabelText("Tamaño del PDF (KB)")).toHaveValue("300");
    expect(screen.getByText("Correr el script de reinicio.")).toBeInTheDocument();
  });

  it("envía la corrida con lo escrito y va al detalle", async () => {
    // El id nunca es "nueva": esa ruta es la del propio formulario.
    vi.mocked(servicios.iniciarCorrida).mockResolvedValue({ id: "2026-11-24T16-00-00-000Z-ab12" } as never);
    renderizar();
    await screen.findByText("Cada usuario registra su solicitud.");
    await userEvent.type(screen.getByLabelText("Usuarios"), "5");
    await userEvent.clear(screen.getByLabelText("Peso de Doble envío"));
    await userEvent.type(screen.getByLabelText("Peso de Doble envío"), "20");
    await userEvent.click(screen.getByRole("button", { name: /iniciar corrida/i }));

    await waitFor(() => expect(servicios.iniciarCorrida).toHaveBeenCalled());
    expect(vi.mocked(servicios.iniciarCorrida).mock.calls[0][0]).toMatchObject({
      escenario: "retiro-voluntario-registro",
      ambiente: "DE",
      cantidadUsuarios: 5,
      mezcla: [{ variante: "DIRECTO", peso: 60 }, { variante: "DOBLE_ENVIO", peso: 20 }],
      opciones: { tamanoPdfKb: 300 },
    });
    expect(await screen.findByText("Detalle")).toBeInTheDocument();
  });

  it("no envía sin peso en ninguna variante", async () => {
    renderizar();
    await screen.findByText("Cada usuario registra su solicitud.");
    await userEvent.clear(screen.getByLabelText("Peso de Directo"));
    await userEvent.clear(screen.getByLabelText("Peso de Doble envío"));
    await userEvent.click(screen.getByRole("button", { name: /iniciar corrida/i }));
    expect(await screen.findByText(/asigne peso/i)).toBeInTheDocument();
    expect(servicios.iniciarCorrida).not.toHaveBeenCalled();
  });

  it("muestra el mensaje del backend si rechaza la corrida", async () => {
    vi.mocked(servicios.iniciarCorrida).mockRejectedValue(new Error("x"));
    renderizar();
    await screen.findByText("Cada usuario registra su solicitud.");
    await userEvent.click(screen.getByRole("button", { name: /iniciar corrida/i }));
    expect(await screen.findByText(servicios.MENSAJE_ERROR_GENERAL)).toBeInTheDocument();
  });

  it("cancelar vuelve a la lista", async () => {
    renderizar();
    await screen.findByText("Cada usuario registra su solicitud.");
    await userEvent.click(screen.getByRole("button", { name: /cancelar/i }));
    expect(screen.getByText("Lista")).toBeInTheDocument();
  });
});
