import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as servicios from "../services/corridas.services";
import type { NuevaCorrida, OpcionesReinicio } from "../interfaces/corridas.interface";

/** Cada cuánto se consulta una corrida mientras está en curso. */
const INTERVALO_EN_CURSO_MS = 3000;

export const CLAVES = {
  escenarios: ["escenarios"] as const,
  ambientes: ["ambientes"] as const,
  corridas: ["corridas"] as const,
  corrida: (id: string) => ["corridas", id] as const,
  peticionesUsuario: (id: string, usuario: string) => ["corridas", id, "usuarios", usuario, "peticiones"] as const,
  estadoEscenario: (escenario: string, ambiente: string) => ["escenarios", escenario, "estado", ambiente] as const,
};

export const useEscenarios = () => useQuery({ queryKey: CLAVES.escenarios, queryFn: servicios.listarEscenarios, staleTime: 5 * 60 * 1000 });

export const useAmbientes = () => useQuery({ queryKey: CLAVES.ambientes, queryFn: servicios.listarAmbientes, staleTime: 5 * 60 * 1000 });

/** La lista se refresca sola mientras haya una corrida en curso. */
export const useCorridas = () =>
  useQuery({
    queryKey: CLAVES.corridas,
    queryFn: servicios.listarCorridas,
    refetchInterval: (consulta) => (consulta.state.data?.enCurso ? INTERVALO_EN_CURSO_MS : false),
  });

export const useCorrida = (id: string | undefined) =>
  useQuery({
    queryKey: CLAVES.corrida(id ?? ""),
    queryFn: () => servicios.obtenerCorrida(id ?? ""),
    enabled: Boolean(id),
    refetchInterval: (consulta) => (consulta.state.data?.estado === "EN_CURSO" ? INTERVALO_EN_CURSO_MS : false),
  });

/** El flujo de peticiones de un usuario; se pide al abrirlo y no cambia una vez terminada la corrida. */
export const usePeticionesUsuario = (id: string, usuario: string | null) =>
  useQuery({
    queryKey: CLAVES.peticionesUsuario(id, usuario ?? ""),
    queryFn: () => servicios.obtenerPeticionesUsuario(id, usuario ?? ""),
    enabled: Boolean(usuario),
    staleTime: Infinity,
  });

export const useIniciarCorrida = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nueva: NuevaCorrida) => servicios.iniciarCorrida(nueva),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CLAVES.corridas }),
  });
};

/** Tras reiniciar, el estado del módulo cambia: se vuelve a consultar. */
export const useReiniciarEscenario = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ escenario, ambiente, opciones }: { escenario: string; ambiente: string; opciones: OpcionesReinicio }) =>
      servicios.reiniciarEscenario(escenario, ambiente, opciones),
    onSuccess: (_mensaje, { escenario, ambiente }) => queryClient.invalidateQueries({ queryKey: CLAVES.estadoEscenario(escenario, ambiente) }),
  });
};

/** Estado del módulo del escenario en el ambiente; se consulta al elegir ambos y al pedirlo. */
export const useEstadoEscenario = (escenario: string | null, ambiente: string | null) =>
  useQuery({
    queryKey: CLAVES.estadoEscenario(escenario ?? "", ambiente ?? ""),
    queryFn: () => servicios.obtenerEstadoEscenario(escenario ?? "", ambiente ?? ""),
    enabled: Boolean(escenario && ambiente),
    staleTime: 30 * 1000,
  });
