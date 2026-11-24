import type { Escenario } from "../interfaces/corridas.interface";
import { armarCorrida } from "./armarCorrida";

const escenario: Escenario = {
  id: "retiro-voluntario-registro",
  nombre: "Registro",
  descripcion: "",
  modulo: { id: "RETIRO_VOLUNTARIO", nombre: "Retiro voluntario" },
  variantes: [
    { id: "DIRECTO", nombre: "Directo", descripcion: "", pesoPorDefecto: 60 },
    { id: "DOBLE_ENVIO", nombre: "Doble envío", descripcion: "", pesoPorDefecto: 40 },
  ],
  opciones: [
    { id: "tamanoPdfKb", nombre: "PDF", descripcion: "", tipo: "numero", porDefecto: 300 },
    { id: "conCorreo", nombre: "Correo", descripcion: "", tipo: "booleano", porDefecto: false },
    { id: "nota", nombre: "Nota", descripcion: "", tipo: "texto", porDefecto: "" },
  ],
  mezclaPorDefecto: [],
  validacion: null,
  reinicioDisponible: false,
  estadoDisponible: false,
  reinicioManual: null,
  ambientes: ["DE"],
};

describe("armarCorrida", () => {
  it("convierte lo escrito en pantalla al cuerpo de la petición", () => {
    const corrida = armarCorrida(
      escenario,
      "DE",
      { cantidadUsuarios: "10", rampaSegundos: "5", pausaMinMs: "100", pausaMaxMs: "200" },
      { DIRECTO: "70", DOBLE_ENVIO: "" },
      { tamanoPdfKb: "500", conCorreo: "true", nota: "x" }
    );
    expect(corrida).toEqual({
      escenario: "retiro-voluntario-registro",
      ambiente: "DE",
      cantidadUsuarios: 10,
      mezcla: [{ variante: "DIRECTO", peso: 70 }, { variante: "DOBLE_ENVIO", peso: 0 }],
      rampaSegundos: 5,
      pausaMinMs: 100,
      pausaMaxMs: 200,
      opciones: { tamanoPdfKb: 500, conCorreo: true, nota: "x" },
    });
  });

  it("sin usuarios indicados los deja al backend y usa los valores por defecto", () => {
    const corrida = armarCorrida(escenario, "DE", { cantidadUsuarios: "", rampaSegundos: "", pausaMinMs: "", pausaMaxMs: "" }, {}, { tamanoPdfKb: "abc" });
    expect(corrida.cantidadUsuarios).toBeUndefined();
    expect(corrida).toMatchObject({ rampaSegundos: 0, pausaMinMs: 2000, pausaMaxMs: 8000, opciones: { tamanoPdfKb: 300 } });
  });
});
