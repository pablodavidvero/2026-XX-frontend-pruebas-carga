import { Alerta, Boton, Cargador, Insignia } from "2026-40-ui-react-siamp";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useEstadoEscenario } from "../hooks/useCorridas";
import type { Escenario } from "../interfaces/corridas.interface";
import { mensajeDeError } from "../services/corridas.services";

interface EstadoEscenarioProps {
  escenario: Escenario;
  /** Id del ambiente elegido; sin él no se consulta. */
  ambiente: string | null;
}

/**
 * Lo que el módulo informa de su propio estado en el ambiente (p. ej. si la
 * convocatoria recibe solicitudes), para decidir si hace falta reiniciar
 * antes de lanzar la corrida.
 */
export const EstadoEscenario = ({ escenario, ambiente }: Readonly<EstadoEscenarioProps>) => {
  const estado = useEstadoEscenario(escenario.estadoDisponible ? escenario.id : null, ambiente);

  if (!escenario.estadoDisponible) {
    return <Alerta tono="info">Este módulo todavía no expone la consulta de su estado.</Alerta>;
  }
  if (!ambiente) {
    return <p className="text-sm text-mp-ink-muted">Elija un ambiente para consultar el estado del módulo.</p>;
  }
  if (estado.isPending) {
    return <Cargador texto="Consultando el estado del módulo…" />;
  }
  if (estado.isError) {
    return (
      <div className="flex flex-col gap-3">
        <Alerta tono="error">{mensajeDeError(estado.error)}</Alerta>
        <div>
          <Boton variante="contorno" onClick={() => void estado.refetch()}>
            <RefreshIcon />
            Reintentar
          </Boton>
        </div>
      </div>
    );
  }

  const { titulo, situacion, listoParaCorrida, detalles } = estado.data;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Insignia tono={situacion.tono} pulso={listoParaCorrida}>
          {situacion.texto}
        </Insignia>
        <span className="text-sm font-medium text-mp-ink">{titulo}</span>
        <Boton variante="texto" loading={estado.isFetching} onClick={() => void estado.refetch()}>
          <RefreshIcon />
          Actualizar
        </Boton>
      </div>
      {!listoParaCorrida && (
        <Alerta tono="alerta">El módulo no aceptaría ahora el proceso que prueba el escenario. Reinicie el escenario antes de lanzar la corrida.</Alerta>
      )}
      <dl className="grid gap-3 md:grid-cols-2">
        {detalles.map((detalle) => (
          <div key={detalle.etiqueta}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-mp-ink-muted">{detalle.etiqueta}</dt>
            <dd className="text-sm text-mp-ink">{detalle.valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
