import { duracion, fechaHora, milisegundos, porcentaje, segundos, tamano } from "./formato";

describe("formato", () => {
  it("convierte milisegundos a segundos con un decimal y a milisegundos redondeados", () => {
    expect(segundos(1234)).toBe("1.2 s");
    expect(milisegundos(412.6)).toBe("413 ms");
  });

  it("muestra la fecha y hora local y vacío cuando no hay fecha", () => {
    expect(fechaHora("2026-11-24T16:39:55.940Z")).toMatch(/^\d{2}\/\d{2}\/2026,? \d{2}:\d{2}$/);
    expect(fechaHora(null)).toBe("");
    expect(fechaHora("no es fecha")).toBe("");
  });

  it("calcula la duración entre dos fechas", () => {
    expect(duracion("2026-11-24T10:00:00.000Z", "2026-11-24T10:01:30.000Z")).toBe("90.0 s");
    expect(duracion("2026-11-24T10:00:00.000Z", null)).toBe("");
  });

  it("muestra tamaños en bytes o kilobytes y vacío sin tamaño", () => {
    expect(tamano(820)).toBe("820 B");
    expect(tamano(307200)).toBe("300.0 KB");
    expect(tamano(null)).toBe("");
    expect(tamano(undefined)).toBe("");
  });

  it("calcula porcentajes enteros y 0 sin total", () => {
    expect(porcentaje(1, 3)).toBe(33);
    expect(porcentaje(0, 0)).toBe(0);
  });
});
