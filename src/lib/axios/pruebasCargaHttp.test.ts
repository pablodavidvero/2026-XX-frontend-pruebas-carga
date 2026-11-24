import { basePruebasCarga, pruebasCargaHttp } from "./pruebasCargaHttp";

vi.mock("@/utils/constants/config/envConfig", () => ({
  ENV: { VITE_BACKEND_PRUEBAS_CARGA: "http://localhost:51100/", VITE_TAG_SYSTEM: "8urA" },
}));

describe("pruebasCargaHttp", () => {
  it("arma la base con el prefijo del microservicio, sin barras repetidas", () => {
    expect(basePruebasCarga()).toBe("http://localhost:51100/pruebas-carga");
    expect(basePruebasCarga("https://pruebas-de.mp.gob.gt")).toBe("https://pruebas-de.mp.gob.gt/pruebas-carga");
  });

  it("el cliente apunta al backend de pruebas con el tiempo de espera y los headers JSON", () => {
    expect(pruebasCargaHttp.defaults.baseURL).toBe("http://localhost:51100/pruebas-carga");
    expect(pruebasCargaHttp.defaults.timeout).toBe(30000);
    expect(pruebasCargaHttp.defaults.headers.Accept).toBe("application/json");
  });
});
