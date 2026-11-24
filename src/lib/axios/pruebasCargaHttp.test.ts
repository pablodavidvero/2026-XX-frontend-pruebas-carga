import { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { guardarSesion } from "@/features/auth/store/sesion.store";
import { aplicarSesion, basePruebasCarga } from "./pruebasCargaHttp";

vi.mock("@/utils/constants/config/envConfig", () => ({
  ENV: { VITE_BACKEND_PRUEBAS_CARGA: "http://localhost:51100/", VITE_TAG_SYSTEM: "8urA" },
}));

const configuracion = (): InternalAxiosRequestConfig => ({ headers: new AxiosHeaders() }) as InternalAxiosRequestConfig;

describe("pruebasCargaHttp", () => {
  it("arma la base con el prefijo del microservicio, sin barras repetidas", () => {
    expect(basePruebasCarga()).toBe("http://localhost:51100/pruebas-carga");
    expect(basePruebasCarga("https://pruebas-de.mp.gob.gt")).toBe("https://pruebas-de.mp.gob.gt/pruebas-carga");
  });

  it("con sesión agrega el Bearer, el sistema y el CUI", () => {
    guardarSesion({ accessToken: "tok", cui: "1111111111199", nombre: "P", vence: Date.now() + 1000 });
    const { headers } = aplicarSesion(configuracion());
    expect(headers.get("Authorization")).toBe("Bearer tok");
    expect(headers.get("system")).toBe("8urA");
    expect(headers.get("cui")).toBe("1111111111199");
  });

  it("sin sesión manda los headers vacíos", () => {
    const { headers } = aplicarSesion(configuracion());
    expect(headers.get("Authorization")).toBe("");
    expect(headers.get("cui")).toBe("");
  });
});
