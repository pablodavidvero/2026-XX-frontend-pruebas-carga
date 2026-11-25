import axios from "axios";
import pruebasCargaHttp from "@/lib/axios/pruebasCargaHttp";
import type {
  Ambiente,
  Corrida,
  CorridaResumida,
  Escenario,
  EstadoModulo,
  NuevaCorrida,
  OpcionesReinicio,
  Peticion,
  RespuestaApi,
} from "../interfaces/corridas.interface";

export const MENSAJE_ERROR_GENERAL = "No fue posible completar la operación. Intente de nuevo más tarde.";

/** Mensaje para la persona: el `msg` del backend si vino; si no, el general. */
export const mensajeDeError = (error: unknown): string => {
  if (axios.isAxiosError<RespuestaApi<unknown>>(error)) {
    const msg = error.response?.data?.msg;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return MENSAJE_ERROR_GENERAL;
};

export const listarEscenarios = async (): Promise<Escenario[]> => {
  const { data } = await pruebasCargaHttp.get<RespuestaApi<{ escenarios: Escenario[] }>>("/escenarios");
  return data.data.escenarios;
};

export const listarAmbientes = async (): Promise<Ambiente[]> => {
  const { data } = await pruebasCargaHttp.get<RespuestaApi<{ ambientes: Ambiente[] }>>("/ambientes");
  return data.data.ambientes;
};

export const listarCorridas = async (): Promise<{ corridas: CorridaResumida[]; enCurso: string | null }> => {
  const { data } = await pruebasCargaHttp.get<RespuestaApi<{ corridas: CorridaResumida[]; enCurso: string | null }>>("/corridas");
  return data.data;
};

export const obtenerCorrida = async (id: string): Promise<Corrida> => {
  const { data } = await pruebasCargaHttp.get<RespuestaApi<{ corrida: Corrida }>>(`/corridas/${encodeURIComponent(id)}`);
  return data.data.corrida;
};

/** Las peticiones de un usuario de la corrida, en el orden en que salieron. */
export const obtenerPeticionesUsuario = async (id: string, usuario: string): Promise<Peticion[]> => {
  const { data } = await pruebasCargaHttp.get<RespuestaApi<{ peticiones: Peticion[] }>>(
    `/corridas/${encodeURIComponent(id)}/usuarios/${encodeURIComponent(usuario)}/peticiones`
  );
  return data.data.peticiones;
};

export const iniciarCorrida = async (nueva: NuevaCorrida): Promise<CorridaResumida> => {
  const { data } = await pruebasCargaHttp.post<RespuestaApi<{ corrida: CorridaResumida }>>("/corridas", nueva);
  return data.data.corrida;
};

/** Reporte en Markdown, como texto. */
export const obtenerReporte = async (id: string): Promise<string> => {
  const { data } = await pruebasCargaHttp.get<string>(`/corridas/${encodeURIComponent(id)}/reporte`, {
    responseType: "text",
    headers: { Accept: "text/markdown" },
  });
  return data;
};

export const reiniciarEscenario = async (idEscenario: string, ambiente: string, opciones: OpcionesReinicio): Promise<string> => {
  const { data } = await pruebasCargaHttp.post<RespuestaApi<object>>(`/escenarios/${encodeURIComponent(idEscenario)}/reinicio`, {
    ambiente,
    ...opciones,
  });
  return data.msg;
};

export const obtenerEstadoEscenario = async (idEscenario: string, ambiente: string): Promise<EstadoModulo> => {
  const { data } = await pruebasCargaHttp.get<RespuestaApi<{ estado: EstadoModulo }>>(`/escenarios/${encodeURIComponent(idEscenario)}/estado`, {
    params: { ambiente },
  });
  return data.data.estado;
};
