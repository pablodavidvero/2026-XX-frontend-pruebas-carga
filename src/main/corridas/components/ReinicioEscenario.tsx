import { useState } from "react";
import { toast } from "sonner";
import { Alerta, Boton, CampoTexto, Dialogo, Interruptor } from "2026-40-ui-react-siamp";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { useReiniciarEscenario } from "../hooks/useCorridas";
import type { Escenario, OpcionesReinicio } from "../interfaces/corridas.interface";
import { mensajeDeError } from "../services/corridas.services";
import { enteroONada } from "../utils/armarCorrida";

interface ReinicioEscenarioProps {
  escenario: Escenario;
  /** Id del ambiente elegido; sin él el botón queda deshabilitado. */
  ambiente: string | null;
  nombreAmbiente?: string;
}

/** Período por defecto: abierto desde hace 5 minutos y por 2 horas. */
const PERIODO_POR_DEFECTO = { minutosInicio: "-5", minutosFin: "120" };

/**
 * Deja el módulo listo para otra corrida. Mientras el módulo no exponga su API
 * de reinicio, muestra el procedimiento manual en lugar del botón. Al confirmar
 * se elige qué hacer con la convocatoria: moverle el período (una apertura
 * futura sirve para probar "antes de la apertura" y un cierre cercano para
 * "después del cierre") o dejarla como está y solo anular las solicitudes.
 */
export const ReinicioEscenario = ({ escenario, ambiente, nombreAmbiente }: Readonly<ReinicioEscenarioProps>) => {
  const [confirmando, setConfirmando] = useState(false);
  const [periodo, setPeriodo] = useState(PERIODO_POR_DEFECTO);
  const [conservarConvocatoria, setConservarConvocatoria] = useState(false);
  const [errorPeriodo, setErrorPeriodo] = useState<string | null>(null);
  const reinicio = useReiniciarEscenario();

  if (!escenario.reinicioDisponible) {
    return (
      <Alerta tono="alerta" titulo="Reinicio manual">
        {escenario.reinicioManual ?? "Este módulo todavía no expone el reinicio de su escenario."}
      </Alerta>
    );
  }

  /** El período elegido, o `null` con el motivo ya mostrado si no sirve. */
  const periodoElegido = (): Pick<OpcionesReinicio, "minutosInicio" | "minutosFin"> | null => {
    const minutosInicio = enteroONada(periodo.minutosInicio);
    const minutosFin = enteroONada(periodo.minutosFin);
    if (minutosInicio === undefined || minutosFin === undefined) {
      setErrorPeriodo("Indique los minutos para la apertura y para el cierre.");
      return null;
    }
    if (minutosFin <= minutosInicio) {
      setErrorPeriodo("El cierre debe ser posterior a la apertura.");
      return null;
    }
    return { minutosInicio, minutosFin };
  };

  const reiniciar = () => {
    if (!ambiente) return;
    // Al conservar la convocatoria el período no se usa; se manda el de siempre para completar la petición.
    const periodoAEnviar = conservarConvocatoria ? { minutosInicio: -5, minutosFin: 120 } : periodoElegido();
    if (!periodoAEnviar) return;
    setErrorPeriodo(null);
    reinicio.mutate(
      { escenario: escenario.id, ambiente, opciones: { ...periodoAEnviar, conservarConvocatoria } },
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
        <div className="flex flex-col gap-4">
          <Interruptor
            etiqueta="Conservar la convocatoria"
            descripcion="Solo se anulan las solicitudes; el período de registro y el estado de la convocatoria quedan como están."
            activo={conservarConvocatoria}
            onCambiar={setConservarConvocatoria}
          />
          {!conservarConvocatoria && (
            <>
              <p className="text-sm text-mp-ink-muted">
                El período de registro queda en minutos respecto de ahora: un valor negativo en la apertura significa que ya abrió. Para
                probar "antes de la apertura" ponga una apertura futura; para "después del cierre", un cierre cercano.
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <CampoTexto
                  etiqueta="Minutos para la apertura"
                  valor={periodo.minutosInicio}
                  onCambiar={(valor) => setPeriodo((actual) => ({ ...actual, minutosInicio: valor }))}
                  inputMode="numeric"
                  pista="-5: abrió hace 5 minutos"
                />
                <CampoTexto
                  etiqueta="Minutos para el cierre"
                  valor={periodo.minutosFin}
                  onCambiar={(valor) => setPeriodo((actual) => ({ ...actual, minutosFin: valor }))}
                  inputMode="numeric"
                  pista="120: cierra en 2 horas"
                />
              </div>
              {errorPeriodo && <Alerta tono="error">{errorPeriodo}</Alerta>}
            </>
          )}
          <p className="text-sm text-mp-ink-muted">Esta acción solo está disponible en ambientes de pruebas.</p>
        </div>
      </Dialogo>
    </>
  );
};
