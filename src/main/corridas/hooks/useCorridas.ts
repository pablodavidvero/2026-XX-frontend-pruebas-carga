import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as servicios from "../services/corridas.services";
import type { NuevaCorrida } from "../interfaces/corridas.interface";

/** Cada cuánto se consulta una corrida mientras está en curso. */
const INTERVALO_EN_CURSO_MS = 3000;

export const CLAVES = {
  escenarios: ["escenarios"] as const,
  ambientes: ["ambientes"] as const,
  corridas: ["corridas"] as const,
  corrida: (id: string) => ["corridas", id] as const,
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

export const useIniciarCorrida = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nueva: NuevaCorrida) => servicios.iniciarCorrida(nueva),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CLAVES.corridas }),
  });
};

export const useReiniciarEscenario = () =>
  useMutation({
    mutationFn: ({ escenario, ambiente }: { escenario: string; ambiente: string }) => servicios.reiniciarEscenario(escenario, ambiente),
  });
