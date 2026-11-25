import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import * as servicios from "../services/corridas.services";
import type { Corrida } from "../interfaces/corridas.interface";
import { DetalleCorridaPage } from "./DetalleCorridaPage";

vi.mock("../services/corridas.services", async (importar) => ({
  ...(await importar<typeof servicios>()),
  obtenerCorrida: vi.fn(),
  listarEscenarios: vi.fn(),
  obtenerReporte: vi.fn(),
  obtenerPeticionesUsuario: vi.fn(),
}));

const estadistica = { cantidad: 1, min: 1000, p50: 1200, p95: 1600, max: 1600, promedio: 1300 };

const corrida: Corrida = {
  id: "c1",
  estado: "TERMINADA",
  parametros: {
    escenario: "e",
    ambiente: "DE",
    mezcla: [{ variante: "DIRECTO", peso: 100 }],
    rampaSegundos: 0,
    pausaMinMs: 10,
    pausaMaxMs: 20,
    opciones: {},
  },
  nombreEscenario: "Registro de solicitudes",
  nombreAmbiente: "Desarrollo",
  lanzadaPor: "999",
  inicioUtc: "2026-11-24T16:00:00.000Z",
  finUtc: "2026-11-24T16:01:00.000Z",
  avance: { total: 2, terminados: 2 },
  resumen: {
    usuarios: 2,
    completados: 1,
    rechazados: 0,
    fallos: 1,
    intentosFallidos: 1,
    erroresInesperados: [{ usuario: "u2", variante: "DIRECTO", paso: "Login SSO", status: 0, ms: 10, esperado: false, codigo: null, mensaje: "rechazado" }],
    total: estadistica,
    proceso: estadistica,
    sistema: estadistica,
    porPaso: [{ paso: "Registro", ...estadistica, exitosas: 1, fallasEsperadas: 0, fallasInesperadas: 0 }],
    accionesCriticas: [
      { paso: "Descarga del formulario de la solicitud", ...estadistica, p90: 1500, exitosas: 1, fallasEsperadas: 0, fallasInesperadas: 1, porcentajeError: 50, esperaP50: 900 },
    ],
    porVariante: [{ variante: "DIRECTO", usuarios: 2, completados: 1, total: estadistica, proceso: estadistica, sistema: estadistica }],
  },
  error: null,
  resultados: [
    { usuario: "u1", variante: "DIRECTO", cui: "1", desenlace: "COMPLETADO", referencia: "RV-1", msTotal: 1200, msProceso: 800, msSistema: 500, msPausas: 700, intentosFallidos: 1, error: null },
    { usuario: "u2", variante: "DIRECTO", cui: "2", desenlace: "FALLO", referencia: null, msTotal: 10, msProceso: null, msSistema: 10, msPausas: 0, intentosFallidos: 0, error: "Login rechazado" },
  ],
};

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={["/corridas/c1"]}>
        <Routes>
          <Route path="/corridas/:id" element={<DetalleCorridaPage />} />
          <Route path="/" element={<p>Lista</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );

describe("DetalleCorridaPage", () => {
  beforeEach(() => {
    vi.mocked(servicios.listarEscenarios).mockResolvedValue([
      { id: "e", nombre: "E", descripcion: "", modulo: { id: "M", nombre: "M" }, variantes: [], opciones: [], mezclaPorDefecto: [], validacion: "Correr el SQL de validación.", reinicioDisponible: false, reinicioManual: null, estadoDisponible: false, ambientes: ["DE"] },
    ]);
  });

  it("muestra el resumen de una corrida terminada con sus tablas y la validación", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue(corrida);
    renderizar();

    expect(await screen.findByText("Registro de solicitudes")).toBeInTheDocument();
    expect(screen.getByText("Terminada")).toBeInTheDocument();
    expect(screen.getByText("Completaron")).toBeInTheDocument();
    expect(screen.getByText("Tiempo del proceso completo")).toBeInTheDocument();
    // El indicador y la tabla de errores inesperados llevan el mismo título.
    expect(screen.getAllByText("Errores inesperados")).toHaveLength(2);
    expect(screen.getByText("rechazado")).toBeInTheDocument();
    expect(screen.getByText("Correr el SQL de validación.")).toBeInTheDocument();
    expect(screen.getByText("RV-1")).toBeInTheDocument();
    expect(screen.getByText("Login rechazado")).toBeInTheDocument();
  });

  it("muestra las acciones críticas con sus percentiles y el tiempo del servidor", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue(corrida);
    renderizar();

    expect(await screen.findByText("Acciones críticas")).toBeInTheDocument();
    const fila = screen.getByText("Descarga del formulario de la solicitud").closest("tr");
    expect(fila).toHaveTextContent("50.0 %");
    expect(fila).toHaveTextContent("1500 ms");
    expect(fila).toHaveTextContent("900 ms");
  });

  it("una corrida anterior, sin acciones críticas, no muestra esa tabla", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue({ ...corrida, resumen: { ...corrida.resumen!, accionesCriticas: undefined } });
    renderizar();
    expect(await screen.findByText("Tiempo del proceso completo")).toBeInTheDocument();
    expect(screen.queryByText("Acciones críticas")).not.toBeInTheDocument();
  });

  it("abre el flujo de peticiones de un usuario con sus tiempos y lo enviado y obtenido", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue(corrida);
    vi.mocked(servicios.obtenerPeticionesUsuario).mockResolvedValue([
      {
        usuario: "u1",
        variante: "DIRECTO",
        paso: "Login SSO",
        orden: 1,
        inicioUtc: "2026-11-24T16:00:00.000Z",
        desdeInicioMs: 0,
        metodo: "POST",
        ruta: "/oauth/user/token",
        status: 200,
        ms: 200,
        msEspera: 200,
        msRecepcion: 0,
        bytesEnviados: null,
        bytesRecibidos: null,
        esperado: false,
        codigo: null,
        mensaje: null,
        enviado: '{ "password": "[oculto]" }',
        obtenido: null,
      },
      {
        usuario: "u1",
        variante: "DIRECTO",
        paso: "Registro",
        orden: 2,
        inicioUtc: "2026-11-24T16:00:05.000Z",
        desdeInicioMs: 5000,
        metodo: "POST",
        ruta: "/retiro-voluntario/solicitante/solicitudes",
        status: 409,
        ms: 1200,
        msEspera: 1000,
        msRecepcion: 200,
        bytesEnviados: 307200,
        bytesRecibidos: 120,
        esperado: true,
        codigo: "DUPLICADA",
        mensaje: "Ya existe",
        enviado: '{ "datos": { "idConvocatoria": 7 } }',
        obtenido: '{ "msg": "Ya existe" }',
      },
    ]);
    renderizar();

    await userEvent.click(await screen.findByRole("button", { name: "Ver el flujo de peticiones de u1" }));

    expect(await screen.findByText("Usuario u1")).toBeInTheDocument();
    expect(await screen.findByText("POST /retiro-voluntario/solicitante/solicitudes")).toBeInTheDocument();
    expect(screen.getByText("409 esperado")).toBeInTheDocument();
    // En el total enviado del usuario y en la fila del registro.
    expect(screen.getAllByText("300.0 KB")).toHaveLength(2);
    expect(servicios.obtenerPeticionesUsuario).toHaveBeenCalledWith("c1", "u1");

    const [, verRegistro] = screen.getAllByRole("button", { name: "Ver lo enviado y lo obtenido" });
    await userEvent.click(verRegistro);
    expect(await screen.findByText('{ "msg": "Ya existe" }')).toBeInTheDocument();
    expect(screen.getByText('{ "datos": { "idConvocatoria": 7 } }')).toBeInTheDocument();
  });

  it("el flujo de una corrida anterior avisa que solo tiene paso, status y tiempo", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue(corrida);
    vi.mocked(servicios.obtenerPeticionesUsuario).mockResolvedValue([
      { usuario: "u2", variante: "DIRECTO", paso: "Login SSO", orden: 1, status: 0, ms: 10, esperado: false, codigo: null, mensaje: "rechazado" },
    ]);
    renderizar();

    await userEvent.click(await screen.findByRole("button", { name: "Ver el flujo de peticiones de u2" }));

    expect(await screen.findByText(/anterior al registro del flujo por petición/)).toBeInTheDocument();
    expect(screen.getByText("Sin respuesta")).toBeInTheDocument();
  });

  it("si el flujo no se puede consultar lo dice", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue(corrida);
    vi.mocked(servicios.obtenerPeticionesUsuario).mockRejectedValue(new Error("falló"));
    renderizar();

    await userEvent.click(await screen.findByRole("button", { name: "Ver el flujo de peticiones de u1" }));

    expect(await screen.findByText(servicios.MENSAJE_ERROR_GENERAL)).toBeInTheDocument();
  });

  it("descarga el reporte", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue(corrida);
    vi.mocked(servicios.obtenerReporte).mockResolvedValue("# Reporte");
    const crearUrl = vi.fn(() => "blob:reporte");
    const revocar = vi.fn();
    vi.stubGlobal("URL", { ...URL, createObjectURL: crearUrl, revokeObjectURL: revocar });
    const clic = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    renderizar();
    await userEvent.click(await screen.findByRole("button", { name: /descargar reporte/i }));

    await waitFor(() => expect(servicios.obtenerReporte).toHaveBeenCalledWith("c1"));
    await waitFor(() => expect(clic).toHaveBeenCalled());
    expect(revocar).toHaveBeenCalledWith("blob:reporte");
  });

  it("mientras corre muestra el avance y no deja descargar", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue({ ...corrida, estado: "EN_CURSO", finUtc: null, resumen: null, avance: { total: 2, terminados: 1 }, resultados: [] });
    renderizar();
    expect(await screen.findByText(/1 de 2 usuarios terminaron/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /descargar reporte/i })).toBeDisabled();
    expect(screen.getByText("En curso", { selector: "span" })).toBeInTheDocument();
  });

  it("una corrida fallida muestra el motivo", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue({ ...corrida, estado: "FALLIDA", resumen: null, resultados: [], error: "Sin red" });
    renderizar();
    expect(await screen.findByText("Sin red")).toBeInTheDocument();
  });

  it("si no existe lo dice y permite volver", async () => {
    vi.mocked(servicios.obtenerCorrida).mockRejectedValue(new Error("404"));
    renderizar();
    expect(await screen.findByText(servicios.MENSAJE_ERROR_GENERAL)).toBeInTheDocument();
  });

  it("el botón Volver regresa a la lista", async () => {
    vi.mocked(servicios.obtenerCorrida).mockResolvedValue(corrida);
    renderizar();
    await userEvent.click(await screen.findByRole("button", { name: /volver/i }));
    expect(screen.getByText("Lista")).toBeInTheDocument();
  });
});
