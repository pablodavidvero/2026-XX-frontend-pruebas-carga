import { useState } from "react";
import { toast } from "sonner";
import { Alerta, Boton, Dialogo } from "2026-40-ui-react-siamp";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { useReiniciarEscenario } from "../hooks/useCorridas";
import type { Escenario } from "../interfaces/corridas.interface";
import { mensajeDeError } from "../services/corridas.services";

interface ReinicioEscenarioProps {
  escenario: Escenario;
  /** Id del ambiente elegido; sin él el botón queda deshabilitado. */
  ambiente: string | null;
  nombreAmbiente?: string;
}

/**
 * Deja el módulo listo para otra corrida. Mientras el módulo no exponga su API
 * de reinicio, muestra el procedimiento manual en lugar del botón.
 */
export const ReinicioEscenario = ({ escenario, ambiente, nombreAmbiente }: Readonly<ReinicioEscenarioProps>) => {
  const [confirmando, setConfirmando] = useState(false);
  const reinicio = useReiniciarEscenario();

  if (!escenario.reinicioDisponible) {
    return (
      <Alerta tono="alerta" titulo="Reinicio manual">
        {escenario.reinicioManual ?? "Este módulo todavía no expone el reinicio de su escenario."}
      </Alerta>
    );
  }

  const reiniciar = () => {
    if (!ambiente) return;
    reinicio.mutate(
      { escenario: escenario.id, ambiente },
      {
        onSuccess: (mensaje) => {
          toast.success(mensaje || "El escenario se reinició.");
          setConfirmando(false);
        },
        onError: (error) => toast.error(mensajeDeError(error)),
      }
    );
  };

  return (
    <>
      <Boton variante="contorno" disabled={!ambiente} onClick={() => setConfirmando(true)}>
        <RestartAltIcon />
        Reiniciar escenario
      </Boton>
      <Dialogo
        abierto={confirmando}
        onCerrar={() => setConfirmando(false)}
        titulo="Reiniciar el escenario"
        descripcion={`Se dejará el módulo ${escenario.modulo.nombre} listo para otra corrida en ${nombreAmbiente ?? ambiente ?? ""}. Las solicitudes de prueba registradas se anularán.`}
        acciones={
          <>
            <Boton variante="texto" onClick={() => setConfirmando(false)}>
              Cancelar
            </Boton>
            <Boton variante="peligro" loading={reinicio.isPending} onClick={reiniciar}>
              Reiniciar
            </Boton>
          </>
        }
      >
        <p className="text-sm text-mp-ink-muted">Esta acción solo está disponible en ambientes de pruebas.</p>
      </Dialogo>
    </>
  );
};
