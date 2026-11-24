import { act, renderHook } from "@testing-library/react";
import { borrarSesion, guardarSesion, leerSesion, type Sesion } from "./sesion.store";
import { useSesion } from "./sesion.context";
import { SesionProvider } from "./SesionProvider";

const sesion: Sesion = { accessToken: "tok", cui: "1111111111199", nombre: "Persona de Prueba", vence: Date.now() + 60_000 };

describe("sesion.store", () => {
  it("guarda y lee la sesión vigente", () => {
    guardarSesion(sesion);
    expect(leerSesion()).toEqual(sesion);
  });

  it("descarta una sesión vencida o mal formada", () => {
    guardarSesion({ ...sesion, vence: Date.now() - 1 });
    expect(leerSesion()).toBeNull();
    localStorage.setItem("pruebas-carga:sesion", "{no es json");
    expect(leerSesion()).toBeNull();
    localStorage.setItem("pruebas-carga:sesion", JSON.stringify({ cui: 1 }));
    expect(leerSesion()).toBeNull();
  });

  it("borra la sesión", () => {
    guardarSesion(sesion);
    borrarSesion();
    expect(leerSesion()).toBeNull();
  });
});

describe("SesionProvider", () => {
  it("expone la sesión guardada y permite iniciar y cerrar", () => {
    guardarSesion(sesion);
    const { result } = renderHook(() => useSesion(), { wrapper: SesionProvider });
    expect(result.current.sesion?.cui).toBe(sesion.cui);

    act(() => result.current.cerrar());
    expect(result.current.sesion).toBeNull();
    expect(leerSesion()).toBeNull();

    act(() => result.current.iniciar({ ...sesion, nombre: "Otra" }));
    expect(result.current.sesion?.nombre).toBe("Otra");
    expect(leerSesion()?.nombre).toBe("Otra");
  });

  it("fuera del proveedor avisa", () => {
    expect(() => renderHook(() => useSesion())).toThrow("SesionProvider");
  });
});
