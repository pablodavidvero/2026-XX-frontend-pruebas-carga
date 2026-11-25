/* Contratos de 2026-XX-back-pruebas-carga (`/pruebas-carga`). */

export interface VarianteEscenario {
  id: string;
  nombre: string;
  descripcion: string;
  pesoPorDefecto: number;
}

export interface OpcionEscenario {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: "numero" | "texto" | "booleano";
  porDefecto: string | number | boolean;
  min?: number;
  max?: number;
}

export interface PesoVariante {
  variante: string;
  peso: number;
}

export interface Escenario {
  id: string;
  nombre: string;
  descripcion: string;
  modulo: { id: string; nombre: string };
  variantes: VarianteEscenario[];
  opciones: OpcionEscenario[];
  mezclaPorDefecto: PesoVariante[];
  validacion: string | null;
  reinicioDisponible: boolean;
  reinicioManual: string | null;
  /** El módulo expone la consulta de su estado (`GET /escenarios/:id/estado`). */
  estadoDisponible: boolean;
  /** Ids de los ambientes donde puede correr. */
  ambientes: string[];
}

export type TonoEstado = "exito" | "info" | "alerta" | "error" | "neutro";

/** Estado del módulo según su propia API, consultado con un usuario de prueba antes de lanzar la corrida. */
export interface EstadoModulo {
  titulo: string;
  situacion: { codigo: string; texto: string; tono: TonoEstado };
  /** El módulo aceptaría ahora el proceso que prueba el escenario. */
  listoParaCorrida: boolean;
  consultadoEn: string;
  detalles: { etiqueta: string; valor: string }[];
}

export interface Ambiente {
  id: string;
  nombre: string;
  urlOauth: string;
  modulos: { id: string; url: string }[];
  /** Cuentas de prueba del SSO registradas para el ambiente: el máximo de usuarios de una corrida. */
  usuariosPrueba: number;
}

/** Cómo reiniciar el módulo. */
export interface OpcionesReinicio {
  /** Con qué período queda, en minutos respecto de ahora (negativo = ya abrió). Se ignoran al conservar la convocatoria. */
  minutosInicio: number;
  minutosFin: number;
  /** No tocar la convocatoria (ni período ni estado): solo anular las solicitudes de prueba. */
  conservarConvocatoria: boolean;
}

export type Opciones = Record<string, string | number | boolean>;

export interface ParametrosCorrida {
  escenario: string;
  ambiente: string;
  cantidadUsuarios?: number;
  mezcla: PesoVariante[];
  rampaSegundos: number;
  pausaMinMs: number;
  pausaMaxMs: number;
  opciones: Opciones;
}

export type EstadoCorrida = "EN_CURSO" | "TERMINADA" | "FALLIDA";
export type Desenlace = "COMPLETADO" | "RECHAZADO" | "FALLO";

export interface Medicion {
  usuario: string;
  variante: string;
  paso: string;
  status: number;
  /** De que sale la petición a que termina de llegar la respuesta. */
  ms: number;
  esperado: boolean;
  codigo: string | null;
  mensaje: string | null;
}

/**
 * Una petición del flujo de un usuario, con su detalle. Los campos opcionales
 * faltan en las corridas anteriores al 2026-11-25, que no los medían.
 */
export interface Peticion extends Medicion {
  orden: number;
  inicioUtc?: string;
  /** Desde que arrancó el usuario (antes del login) hasta que salió la petición. */
  desdeInicioMs?: number;
  metodo?: string;
  ruta?: string;
  /** Hasta que llegan los encabezados: lo que tardó el servidor en contestar. */
  msEspera?: number;
  /** Lo que tardó en llegar el cuerpo de la respuesta. */
  msRecepcion?: number;
  bytesEnviados?: number | null;
  bytesRecibidos?: number | null;
  /** Lo enviado y lo obtenido, resumidos y sin datos sensibles. */
  enviado?: string | null;
  obtenido?: string | null;
}

export interface ResultadoUsuario {
  usuario: string;
  variante: string;
  cui: string;
  desenlace: Desenlace;
  referencia: string | null;
  msTotal: number;
  msProceso: number | null;
  msSistema: number;
  msPausas: number;
  intentosFallidos: number;
  error: string | null;
}

export interface Estadistica {
  cantidad: number;
  min: number;
  p50: number;
  /** Falta en las corridas anteriores al 2026-11-25. */
  p90?: number;
  p95: number;
  max: number;
  promedio: number;
}

export interface EstadisticaPaso extends Estadistica {
  paso: string;
  exitosas: number;
  fallasEsperadas: number;
  fallasInesperadas: number;
  /** Fallas inesperadas sobre el total, en porcentaje; falta en corridas anteriores. */
  porcentajeError?: number;
  /** Mediana de lo que tardó el servidor en contestar; falta en corridas anteriores. */
  esperaP50?: number;
}

export interface EstadisticaVariante {
  variante: string;
  usuarios: number;
  completados: number;
  total: Estadistica;
  proceso: Estadistica;
  sistema: Estadistica;
}

export interface Resumen {
  usuarios: number;
  completados: number;
  rechazados: number;
  fallos: number;
  intentosFallidos: number;
  erroresInesperados: Medicion[];
  total: Estadistica;
  proceso: Estadistica;
  sistema: Estadistica;
  porPaso: EstadisticaPaso[];
  /** Pasos que el escenario marca como críticos; falta en corridas anteriores. */
  accionesCriticas?: EstadisticaPaso[];
  porVariante: EstadisticaVariante[];
}

export interface CorridaResumida {
  id: string;
  estado: EstadoCorrida;
  parametros: ParametrosCorrida;
  nombreEscenario: string;
  nombreAmbiente: string;
  lanzadaPor: string;
  inicioUtc: string;
  finUtc: string | null;
  avance: { total: number; terminados: number };
  resumen: Resumen | null;
  error: string | null;
}

/** El detalle de una corrida; las peticiones de cada usuario se piden aparte. */
export interface Corrida extends CorridaResumida {
  resultados: ResultadoUsuario[];
}

/** Lo que se envía al lanzar una corrida; el backend completa lo que falte. */
export interface NuevaCorrida {
  escenario: string;
  ambiente: string;
  cantidadUsuarios?: number;
  mezcla?: PesoVariante[];
  rampaSegundos?: number;
  pausaMinMs?: number;
  pausaMaxMs?: number;
  opciones?: Opciones;
}

export interface RespuestaApi<T> {
  valid: boolean;
  msg: string;
  data: T;
  code?: string;
}
