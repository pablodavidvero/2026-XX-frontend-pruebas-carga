import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import * as servicios from "../services/corridas.services";
import type { CorridaResumida } from "../interfaces/corridas.interface";
import { CorridasPage } from "./CorridasPage";

vi.mock("../services/corridas.services", async (importar) => ({
  ...(await importar<typeof servicios>()),
  listarCorridas: vi.fn(),
}));

const corrida: CorridaResumida = {
  id: "c1",
  estado: "TERMINADA",
  parametros: { escenario: "e", ambiente: "DE", mezcla: [], rampaSegundos: 0, pausaMinMs: 0, pausaMaxMs: 0, opciones: {} },
  nombreEscenario: "Registro de solicitudes",
  nombreAmbiente: "Desarrollo",
  lanzadaPor: "1",
  inicioUtc: "2026-11-24T16:00:00.000Z",
  finUtc: "2026-11-24T16:01:00.000Z",
  avance: { total: 20, terminados: 20 },
  resumen: {
    usuarios: 20,
    completados: 18,
    rechazados: 2,
    fallos: 0,
    intentosFallidos: 9,
    erroresInesperados: [],
    total: { cantidad: 18, min: 1000, p50: 1200, p95: 1600, max: 1600, promedio: 1300 },
    proceso: { cantidad: 18, min: 0, p50: 0, p95: 0, max: 0, promedio: 0 },
    sistema: { cantidad: 18, min: 0, p50: 0, p95: 0, max: 0, promedio: 0 },
    porPaso: [],
    porVariante: [],
  },
  error: null,
};

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<CorridasPage />} />
          <Route path="/corridas/nueva" element={<p>Formulario</p>} />
          <Route path="/corridas/:id" element={<p>Detalle</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );

describe("CorridasPage", () => {
  it("sin corridas muestra el estado vacío con la acción de crear", async () => {
    vi.mocked(servicios.listarCorridas).mockResolvedValue({ corridas: [], enCurso: null });
    renderizar();
    expect(await screen.findByText("Aún no hay corridas")).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: /nueva corrida/i })[0]);
    expect(screen.getByText("Formulario")).toBeInTheDocument();
  });

  it("lista las corridas y abre el detalle al pulsar una fila", async () => {
    vi.mocked(servicios.listarCorridas).mockResolvedValue({ corridas: [corrida], enCurso: null });
    renderizar();
    expect(await screen.findByText("Registro de solicitudes")).toBeInTheDocument();
    expect(screen.getByText("Terminada")).toBeInTheDocument();
    expect(screen.getByText("1.2 s")).toBeInTheDocument();
    await userEvent.click(screen.getByText("Registro de solicitudes"));
    expect(screen.getByText("Detalle")).toBeInTheDocument();
  });

  it("con una corrida en curso avisa y no deja iniciar otra", async () => {
    vi.mocked(servicios.listarCorridas).mockResolvedValue({ corridas: [{ ...corrida, estado: "EN_CURSO", avance: { total: 20, terminados: 5 } }], enCurso: "c1" });
    renderizar();
    expect(await screen.findByText(/hay una corrida en curso/i)).toBeInTheDocument();
    expect(screen.getByText("5 / 20")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /nueva corrida/i })).toBeDisabled();
  });

  it("muestra el error cuando la consulta falla", async () => {
    vi.mocked(servicios.listarCorridas).mockRejectedValue(new Error("sin red"));
    renderizar();
    expect(await screen.findByText(servicios.MENSAJE_ERROR_GENERAL)).toBeInTheDocument();
  });
});
