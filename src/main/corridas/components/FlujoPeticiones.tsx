import { Alerta, Cargador, Dialogo, Insignia, ListaDatos, Tabla, type InsigniaTono, type TablaColumna } from "2026-40-ui-react-siamp";
import { fechaHora, milisegundos, segundos, tamano } from "@/utils/functions/formato";
import { usePeticionesUsuario } from "../hooks/useCorridas";
import type { Peticion, ResultadoUsuario } from "../interfaces/corridas.interface";
import { mensajeDeError } from "../services/corridas.services";

interface FlujoPeticionesProps {
  idCorrida: string;
  /** El usuario cuyo flujo se muestra; `null` deja el diálogo cerrado. */
  resultado: ResultadoUsuario | null;
  onCerrar: () => void;
}

const tonoStatus = (peticion: Peticion): InsigniaTono => {
  if (peticion.status >= 200 && peticion.status < 300) return "exito";
  if (peticion.esperado) return "alerta";
  return "error";
};

const textoStatus = (peticion: Peticion): string => {
  if (peticion.status === 0) return "Sin respuesta";
  return peticion.esperado ? `${peticion.status} esperado` : String(peticion.status);
};

/** Hasta dónde llega la última petición, para dibujar la cascada en proporción. */
const finDelFlujo = (peticiones: Peticion[]): number =>
  Math.max(1, ...peticiones.map((peticion) => (peticion.desdeInicioMs ?? 0) + peticion.ms));

/** Barra de la cascada: dónde empieza la petición dentro del flujo y cuánto dura, con la parte del servidor más oscura. */
const BarraCascada = ({ peticion, fin }: Readonly<{ peticion: Peticion; fin: number }>) => {
  const inicio = ((peticion.desdeInicioMs ?? 0) / fin) * 100;
  const ancho = Math.max(0.5, (peticion.ms / fin) * 100);
  const espera = peticion.ms > 0 ? ((peticion.msEspera ?? peticion.ms) / peticion.ms) * 100 : 100;
  return (
    <div className="relative h-3 w-full min-w-40 rounded bg-mp-silver-100" aria-hidden="true">
      <div className="absolute top-0 flex h-3 overflow-hidden rounded" style={{ left: `${inicio}%`, width: `${ancho}%` }}>
        <span className="h-full bg-mp-primary-600" style={{ width: `${espera}%` }} />
        <span className="h-full flex-1 bg-mp-primary-300" />
      </div>
    </div>
  );
};

const columnas = (fin: number, conDetalle: boolean): TablaColumna<Peticion>[] => {
  const basicas: TablaColumna<Peticion>[] = [
    { clave: "orden", titulo: "#", alineacion: "derecha", ancho: "48px" },
    {
      clave: "paso",
      titulo: "Paso",
      destacada: true,
      celda: (p) => (
        <div className="flex flex-col">
          <span>{p.paso}</span>
          {p.ruta && (
            <span className="font-mono text-xs text-mp-ink-muted">
              {p.metodo} {p.ruta}
            </span>
          )}
        </div>
      ),
    },
    { clave: "status", titulo: "Status", celda: (p) => <Insignia tono={tonoStatus(p)}>{textoStatus(p)}</Insignia> },
  ];
  if (!conDetalle) return [...basicas, { clave: "ms", titulo: "Total", alineacion: "derecha", celda: (p) => milisegundos(p.ms) }];
  return [
    ...basicas,
    { clave: "desdeInicioMs", titulo: "Salió a los", alineacion: "derecha", celda: (p) => segundos(p.desdeInicioMs ?? 0) },
    { clave: "msEspera", titulo: "Servidor", alineacion: "derecha", celda: (p) => milisegundos(p.msEspera ?? p.ms) },
    { clave: "msRecepcion", titulo: "Recepción", alineacion: "derecha", celda: (p) => milisegundos(p.msRecepcion ?? 0) },
    { clave: "ms", titulo: "Total", alineacion: "derecha", celda: (p) => milisegundos(p.ms) },
    { clave: "bytesEnviados", titulo: "Enviado", alineacion: "derecha", celda: (p) => tamano(p.bytesEnviados) },
    { clave: "bytesRecibidos", titulo: "Recibido", alineacion: "derecha", celda: (p) => tamano(p.bytesRecibidos) },
    { clave: "cascada", titulo: "Cascada", ancho: "22%", celda: (p) => <BarraCascada peticion={p} fin={fin} /> },
  ];
};

const BloqueContenido = ({ titulo, contenido }: Readonly<{ titulo: string; contenido: string | null | undefined }>) => (
  <div className="flex min-w-0 flex-col gap-1">
    <span className="text-xs font-semibold uppercase tracking-wide text-mp-ink-muted">{titulo}</span>
    <pre className="max-h-72 overflow-auto rounded-md bg-mp-silver-50 p-3 font-mono text-xs whitespace-pre-wrap break-all text-mp-ink">
      {contenido ?? "Sin contenido."}
    </pre>
  </div>
);

/** Lo que se ve al desplegar una petición: sus tiempos y lo que se envió y obtuvo. */
const DetallePeticion = ({ peticion }: Readonly<{ peticion: Peticion }>) => (
  <div className="flex flex-col gap-4 py-2">
    <ListaDatos
      columnas={4}
      datos={[
        { etiqueta: "Salió", valor: peticion.inicioUtc ? new Date(peticion.inicioUtc).toLocaleTimeString("es-GT", { hour12: false }) : "" },
        { etiqueta: "Servidor (hasta los encabezados)", valor: milisegundos(peticion.msEspera ?? peticion.ms) },
        { etiqueta: "Recepción del cuerpo", valor: milisegundos(peticion.msRecepcion ?? 0) },
        { etiqueta: "Total", valor: milisegundos(peticion.ms) },
        { etiqueta: "Enviado", valor: tamano(peticion.bytesEnviados) || "Sin cuerpo" },
        { etiqueta: "Recibido", valor: tamano(peticion.bytesRecibidos) || "Sin respuesta" },
        { etiqueta: "Código", valor: peticion.codigo ?? "" },
        { etiqueta: "Mensaje", valor: peticion.mensaje ?? "" },
      ]}
    />
    <div className="grid gap-4 lg:grid-cols-2">
      <BloqueContenido titulo="Enviado" contenido={peticion.enviado} />
      <BloqueContenido titulo="Obtenido" contenido={peticion.obtenido} />
    </div>
  </div>
);

/**
 * El flujo de un usuario de la corrida: cada petición en el orden en que salió,
 * con sus tiempos (servidor y recepción), lo enviado y lo obtenido. Los datos
 * sensibles ya vienen ocultos del backend.
 */
export const FlujoPeticiones = ({ idCorrida, resultado, onCerrar }: Readonly<FlujoPeticionesProps>) => {
  const { data: peticiones, isPending, error } = usePeticionesUsuario(idCorrida, resultado?.usuario ?? null);
  const lista = peticiones ?? [];
  // Las corridas anteriores al 2026-11-25 solo guardaban paso, status y tiempo total.
  const conDetalle = lista.some((peticion) => peticion.ruta !== undefined);
  const fin = finDelFlujo(lista);

  const contenido = () => {
    if (isPending) return <Cargador bloque texto="Cargando el flujo de peticiones…" />;
    if (error) return <Alerta tono="error">{mensajeDeError(error)}</Alerta>;
    return (
      <div className="flex flex-col gap-4">
        {!conDetalle && (
          <Alerta tono="info">Esta corrida es anterior al registro del flujo por petición: solo hay paso, status y tiempo total.</Alerta>
        )}
        <ListaDatos
          columnas={4}
          datos={[
            { etiqueta: "Peticiones", valor: lista.length },
            { etiqueta: "Tiempo del sistema", valor: segundos(lista.reduce((suma, p) => suma + p.ms, 0)) },
            { etiqueta: "Enviado", valor: tamano(lista.reduce((suma, p) => suma + (p.bytesEnviados ?? 0), 0)) },
            { etiqueta: "Recibido", valor: tamano(lista.reduce((suma, p) => suma + (p.bytesRecibidos ?? 0), 0)) },
          ]}
        />
        <Tabla
          etiqueta="Peticiones del usuario"
          columnas={columnas(fin, conDetalle)}
          filas={lista}
          claveFila={(p) => p.orden}
          textoVacio="El usuario no llegó a hacer peticiones."
          detalle={conDetalle ? { contenido: (p) => <DetallePeticion peticion={p} />, etiqueta: "Ver lo enviado y lo obtenido" } : undefined}
        />
        {conDetalle && (
          <p className="text-xs text-mp-ink-muted">
            En la cascada, la parte oscura es lo que tardó el servidor en contestar y la clara, lo que tardó en llegar la respuesta.
          </p>
        )}
      </div>
    );
  };

  return (
    <Dialogo
      abierto={resultado !== null}
      onCerrar={onCerrar}
      tamano="xl"
      antetitulo="Flujo de peticiones"
      titulo={`Usuario ${resultado?.usuario ?? ""}`}
      descripcion={resultado ? `Variante ${resultado.variante} · ${fechaHora(lista[0]?.inicioUtc ?? null) || "corrida"} · ${resultado.error ?? "sin errores"}` : undefined}
    >
      {contenido()}
    </Dialogo>
  );
};
