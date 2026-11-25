import { AxiosError, AxiosHeaders } from "axios";
import pruebasCargaHttp from "@/lib/axios/pruebasCargaHttp";
import * as servicios from "./corridas.services";

vi.mock("@/lib/axios/pruebasCargaHttp", () => ({ default: { get: vi.fn(), post: vi.fn() } }));

const respuesta = <T,>(data: T) => ({ data: { valid: true, msg: "ok", data } });

describe("corridas.services", () => {
  it("lee escenarios, ambientes y corridas del sobre corporativo", async () => {
    vi.mocked(pruebasCargaHttp.get)
      .mockResolvedValueOnce(respuesta({ escenarios: [{ id: "e" }] }))
      .mockResolvedValueOnce(respuesta({ ambientes: [{ id: "DE" }] }))
      .mockResolvedValueOnce(respuesta({ corridas: [{ id: "c" }], enCurso: null }))
      .mockResolvedValueOnce(respuesta({ corrida: { id: "c" } }));

    expect(await servicios.listarEscenarios()).toEqual([{ id: "e" }]);
    expect(await servicios.listarAmbientes()).toEqual([{ id: "DE" }]);
    expect(await servicios.listarCorridas()).toEqual({ corridas: [{ id: "c" }], enCurso: null });
    expect(await servicios.obtenerCorrida("c")).toEqual({ id: "c" });
    expect(vi.mocked(pruebasCargaHttp.get).mock.calls.map((c) => c[0])).toEqual(["/escenarios", "/ambientes", "/corridas", "/corridas/c"]);
  });

  it("inicia una corrida y reinicia un escenario", async () => {
    vi.mocked(pruebasCargaHttp.post)
      .mockResolvedValueOnce(respuesta({ corrida: { id: "nueva" } }))
      .mockResolvedValueOnce({ data: { valid: true, msg: "El escenario se reinició.", data: {} } });

    expect(await servicios.iniciarCorrida({ escenario: "e", ambiente: "DE" })).toEqual({ id: "nueva" });
    const opciones = { minutosInicio: -5, minutosFin: 120, conservarConvocatoria: true };
    expect(await servicios.reiniciarEscenario("e", "DE", opciones)).toBe("El escenario se reinició.");
    expect(pruebasCargaHttp.post).toHaveBeenCalledWith("/corridas", { escenario: "e", ambiente: "DE" });
    expect(pruebasCargaHttp.post).toHaveBeenCalledWith("/escenarios/e/reinicio", { ambiente: "DE", ...opciones });
  });

  it("pide el flujo de peticiones de un usuario de la corrida", async () => {
    vi.mocked(pruebasCargaHttp.get).mockResolvedValueOnce(respuesta({ peticiones: [{ orden: 1, paso: "Login SSO" }] }));
    expect(await servicios.obtenerPeticionesUsuario("c 1", "111")).toEqual([{ orden: 1, paso: "Login SSO" }]);
    expect(vi.mocked(pruebasCargaHttp.get).mock.calls.at(-1)?.[0]).toBe("/corridas/c%201/usuarios/111/peticiones");
  });

  it("pide el reporte como texto", async () => {
    vi.mocked(pruebasCargaHttp.get).mockResolvedValueOnce({ data: "# Reporte" });
    expect(await servicios.obtenerReporte("c")).toBe("# Reporte");
    expect(pruebasCargaHttp.get).toHaveBeenCalledWith("/corridas/c/reporte", expect.objectContaining({ responseType: "text" }));
  });

  it("toma el mensaje del backend o el general", () => {
    const conMensaje = new AxiosError("Request failed", "409", undefined, undefined, {
      status: 409,
      statusText: "",
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { valid: false, msg: "Ya hay una corrida en curso." },
    });
    expect(servicios.mensajeDeError(conMensaje)).toBe("Ya hay una corrida en curso.");
    expect(servicios.mensajeDeError(new Error("x"))).toBe(servicios.MENSAJE_ERROR_GENERAL);
  });
});
