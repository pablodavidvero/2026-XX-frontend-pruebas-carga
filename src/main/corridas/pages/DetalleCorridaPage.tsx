import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Alerta, BarraProgreso, Boton, Cargador, EncabezadoPagina, Insignia, Tabla, Tarjeta, TarjetaIndicador, type TablaColumna } from "2026-40-ui-react-siamp";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DownloadIcon from "@mui/icons-material/Download";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import RuleIcon from "@mui/icons-material/Rule";
import { duracion, fechaHora, milisegundos, porcentaje, segundos } from "@/utils/functions/formato";
import TimelineIcon from "@mui/icons-material/Timeline";
import { EstadoCorrida } from "../components/EstadoCorrida";
import { FlujoPeticiones } from "../components/FlujoPeticiones";
import { useCorrida, useEscenarios } from "../hooks/useCorridas";
import type { Estadistica, EstadisticaPaso, EstadisticaVariante, Medicion, ResultadoUsuario } from "../interfaces/corridas.interface";
import { mensajeDeError, obtenerReporte } from "../services/corridas.services";

interface FilaMedida extends Estadistica {
  medida: string;
  descripcion: string;
}

const COLUMNAS_MEDIDAS: TablaColumna<FilaMedida>[] = [
  { clave: "medida", titulo: "Medida", destacada: true, celda: (f) => f.medida },
  { clave: "descripcion", titulo: "", celda: (f) => <span className="text-mp-ink-muted">{f.descripcion}</span> },
  { clave: "min", titulo: "Mín.", alineacion: "derecha", celda: (f) => segundos(f.min) },
  { clave: "p50", titulo: "Mediana", alineacion: "derecha", celda: (f) => segundos(f.p50) },
  { clave: "p95", titulo: "p95", alineacion: "derecha", celda: (f) => segundos(f.p95) },
  { clave: "max", titulo: "Máx.", alineacion: "derecha", celda: (f) => segundos(f.max) },
  { clave: "promedio", titulo: "Promedio", alineacion: "derecha", celda: (f) => segundos(f.promedio) },
];

const COLUMNAS_VARIANTES: TablaColumna<EstadisticaVariante>[] = [
  { clave: "variante", titulo: "Variante", destacada: true },
  { clave: "usuarios", titulo: "Usuarios", alineacion: "derecha" },
  { clave: "completados", titulo: "Completados", alineacion: "derecha" },
  { clave: "total", titulo: "Total (mediana)", alineacion: "derecha", celda: (v) => segundos(v.total.p50) },
  { clave: "proceso", titulo: "Proceso (mediana)", alineacion: "derecha", celda: (v) => segundos(v.proceso.p50) },
  { clave: "sistema", titulo: "Sistema (mediana)", alineacion: "derecha", celda: (v) => segundos(v.sistema.p50) },
  { clave: "sistemaMax", titulo: "Sistema (máx.)", alineacion: "derecha", celda: (v) => segundos(v.sistema.max) },
];

const COLUMNAS_PASOS: TablaColumna<EstadisticaPaso>[] = [
  { clave: "paso", titulo: "Paso", destacada: true },
  { clave: "cantidad", titulo: "Llamadas", alineacion: "derecha" },
  { clave: "exitosas", titulo: "Exitosas", alineacion: "derecha" },
  { clave: "fallasEsperadas", titulo: "Fallas esperadas", alineacion: "derecha" },
  {
    clave: "fallasInesperadas",
    titulo: "Fallas inesperadas",
    alineacion: "derecha",
    celda: (p) => (p.fallasInesperadas > 0 ? <Insignia tono="error">{p.fallasInesperadas}</Insignia> : "0"),
  },
  { clave: "p50", titulo: "Mediana", alineacion: "derecha", celda: (p) => milisegundos(p.p50) },
  { clave: "p95", titulo: "p95", alineacion: "derecha", celda: (p) => milisegundos(p.p95) },
  { clave: "max", titulo: "Máx.", alineacion: "derecha", celda: (p) => milisegundos(p.max) },
];

/** Las acciones que el escenario marca como críticas; "Servidor" es hasta que llegan los encabezados de la respuesta. */
const COLUMNAS_CRITICAS: TablaColumna<EstadisticaPaso>[] = [
  { clave: "paso", titulo: "Acción", destacada: true },
  { clave: "cantidad", titulo: "Llamadas", alineacion: "derecha" },
  { clave: "exitosas", titulo: "Exitosas", alineacion: "derecha" },
  {
    clave: "fallasInesperadas",
    titulo: "Errores",
    alineacion: "derecha",
    celda: (p) => (p.fallasInesperadas > 0 ? <Insignia tono="error">{p.fallasInesperadas}</Insignia> : "0"),
  },
  { clave: "porcentajeError", titulo: "% error", alineacion: "derecha", celda: (p) => `${(p.porcentajeError ?? 0).toFixed(1)} %` },
  { clave: "min", titulo: "Mín.", alineacion: "derecha", celda: (p) => milisegundos(p.min) },
  { clave: "p50", titulo: "Mediana", alineacion: "derecha", celda: (p) => milisegundos(p.p50) },
  { clave: "p90", titulo: "p90", alineacion: "derecha", celda: (p) => milisegundos(p.p90 ?? p.p95) },
  { clave: "p95", titulo: "p95", alineacion: "derecha", celda: (p) => milisegundos(p.p95) },
  { clave: "max", titulo: "Máx.", alineacion: "derecha", celda: (p) => milisegundos(p.max) },
  { clave: "promedio", titulo: "Promedio", alineacion: "derecha", celda: (p) => milisegundos(p.promedio) },
  { clave: "esperaP50", titulo: "Servidor (mediana)", alineacion: "derecha", celda: (p) => milisegundos(p.esperaP50 ?? p.p50) },
];

const COLUMNAS_ERRORES: TablaColumna<Medicion>[] = [
  { clave: "usuario", titulo: "Usuario" },
  { clave: "variante", titulo: "Variante" },
  { clave: "paso", titulo: "Paso", destacada: true },
  { clave: "status", titulo: "Status", alineacion: "derecha" },
  { clave: "codigo", titulo: "Código", celda: (m) => m.codigo ?? "" },
  { clave: "mensaje", titulo: "Mensaje", celda: (m) => m.mensaje ?? "" },
];

const TONO_DESENLACE = { COMPLETADO: "exito", RECHAZADO: "alerta", FALLO: "error" } as const;
const TEXTO_DESENLACE = { COMPLETADO: "Completado", RECHAZADO: "Rechazado", FALLO: "Falló" } as const;

const columnasUsuarios = (verFlujo: (resultado: ResultadoUsuario) => void): TablaColumna<ResultadoUsuario>[] => [
  { clave: "usuario", titulo: "Usuario", destacada: true },
  { clave: "variante", titulo: "Variante" },
  { clave: "desenlace", titulo: "Desenlace", celda: (r) => <Insignia tono={TONO_DESENLACE[r.desenlace]}>{TEXTO_DESENLACE[r.desenlace]}</Insignia> },
  { clave: "referencia", titulo: "Referencia", celda: (r) => r.referencia ?? "" },
  { clave: "msTotal", titulo: "Total", alineacion: "derecha", celda: (r) => segundos(r.msTotal) },
  { clave: "msProceso", titulo: "Proceso", alineacion: "derecha", celda: (r) => (r.msProceso === null ? "" : segundos(r.msProceso)) },
  { clave: "msSistema", titulo: "Sistema", alineacion: "derecha", celda: (r) => segundos(r.msSistema) },
  { clave: "intentosFallidos", titulo: "Intentos fallidos", alineacion: "derecha" },
  { clave: "error", titulo: "Detalle", celda: (r) => r.error ?? "" },
  {
    clave: "flujo",
    titulo: "",
    celda: (r) => (
      <Boton variante="texto" tamano="sm" onClick={() => verFlujo(r)} aria-label={`Ver el flujo de peticiones de ${r.usuario}`}>
        <TimelineIcon />
        Ver flujo
      </Boton>
    ),
  },
];

/** Descarga un texto como archivo desde el navegador. */
const descargarTexto = (nombre: string, contenido: string) => {
  const url = URL.createObjectURL(new Blob([contenido], { type: "text/markdown;charset=utf-8" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
};

/** Detalle de una corrida: avance mientras corre y, al terminar, el resumen con sus tablas. */
export const DetalleCorridaPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: corrida, isLoading, error } = useCorrida(id);
  const escenarios = useEscenarios();
  const [descargando, setDescargando] = useState(false);
  const [flujoDe, setFlujoDe] = useState<ResultadoUsuario | null>(null);

  if (isLoading) return <Cargador bloque texto="Cargando la corrida…" />;
  if (error || !corrida) return <Alerta tono="error">{error ? mensajeDeError(error) : "La corrida indicada no existe."}</Alerta>;

  const { resumen, parametros } = corrida;
  const escenario = escenarios.data?.find((e) => e.id === parametros.escenario);
  const medidas: FilaMedida[] = resumen
    ? [
        { medida: "Total", descripcion: "Del login al final, con las pausas de la persona.", ...resumen.total },
        { medida: "Proceso", descripcion: "Desde que se marca el inicio del proceso hasta completarlo.", ...resumen.proceso },
        { medida: "Sistema", descripcion: "Solo lo que tardaron en responder los servicios.", ...resumen.sistema },
      ]
    : [];

  const descargar = async () => {
    setDescargando(true);
    try {
      descargarTexto(`corrida-${corrida.id}.md`, await obtenerReporte(corrida.id));
    } catch (e) {
      toast.error(mensajeDeError(e));
    } finally {
      setDescargando(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <EncabezadoPagina
        antetitulo={corrida.nombreEscenario}
        titulo={`Corrida del ${fechaHora(corrida.inicioUtc)}`}
        insignia={<EstadoCorrida estado={corrida.estado} />}
        datos={[
          { etiqueta: "Ambiente", valor: corrida.nombreAmbiente },
          { etiqueta: "Usuarios", valor: `${corrida.avance.total} (arranque en ${parametros.rampaSegundos} s)` },
          { etiqueta: "Pausas", valor: `${parametros.pausaMinMs}–${parametros.pausaMaxMs} ms` },
          { etiqueta: "Duración", valor: duracion(corrida.inicioUtc, corrida.finUtc) || "En curso" },
          { etiqueta: "Lanzada por", valor: corrida.lanzadaPor },
          { etiqueta: "Mezcla", valor: parametros.mezcla.map((m) => `${m.variante} ${m.peso}`).join(" · ") },
        ]}
        acciones={
          <>
            <Boton variante="texto" onClick={() => navigate("/")}>
              <ArrowBackIcon />
              Volver
            </Boton>
            <Boton variante="contorno" onClick={descargar} loading={descargando} disabled={corrida.estado !== "TERMINADA"}>
              <DownloadIcon />
              Descargar reporte
            </Boton>
          </>
        }
      />

      {corrida.estado === "EN_CURSO" && (
        <Tarjeta>
          <BarraProgreso
            valor={porcentaje(corrida.avance.terminados, corrida.avance.total)}
            etiqueta="Avance de la corrida"
            texto={`${corrida.avance.terminados} de ${corrida.avance.total} usuarios terminaron. La página se actualiza sola.`}
          />
        </Tarjeta>
      )}

      {corrida.estado === "FALLIDA" && (
        <Alerta tono="error" titulo="La corrida no pudo ejecutarse">
          {corrida.error}
        </Alerta>
      )}

      {resumen && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TarjetaIndicador etiqueta="Completaron" valor={resumen.completados} unidad={`de ${resumen.usuarios}`} icono={<CheckCircleOutlineIcon />} tono="exito" />
            <TarjetaIndicador etiqueta="Rechazados por regla" valor={resumen.rechazados} icono={<RuleIcon />} tono="alerta" descripcion="P. ej. no cumplen requisitos" />
            <TarjetaIndicador etiqueta="Fallaron" valor={resumen.fallos} icono={<ErrorOutlineIcon />} tono={resumen.fallos > 0 ? "error" : "acento"} />
            <TarjetaIndicador
              etiqueta="Errores inesperados"
              valor={resumen.erroresInesperados.length}
              icono={<ReportProblemOutlinedIcon />}
              tono={resumen.erroresInesperados.length > 0 ? "error" : "acento"}
              descripcion={`${resumen.intentosFallidos} intentos fallidos provocados`}
            />
          </div>

          {(resumen.accionesCriticas?.length ?? 0) > 0 && (
            <Tabla
              titulo="Acciones críticas"
              columnas={COLUMNAS_CRITICAS}
              filas={resumen.accionesCriticas ?? []}
              claveFila={(p) => p.paso}
            />
          )}

          <Tabla titulo="Tiempo del proceso completo" columnas={COLUMNAS_MEDIDAS} filas={medidas} claveFila={(f) => f.medida} />
          <Tabla titulo="Por variante" columnas={COLUMNAS_VARIANTES} filas={resumen.porVariante} claveFila={(v) => v.variante} />
          <Tabla titulo="Tiempo de respuesta por paso" columnas={COLUMNAS_PASOS} filas={resumen.porPaso} claveFila={(p) => p.paso} />

          {resumen.erroresInesperados.length > 0 && (
            <Tabla
              titulo="Errores inesperados"
              columnas={COLUMNAS_ERRORES}
              filas={resumen.erroresInesperados}
              claveFila={(m) => `${m.usuario}-${m.paso}-${m.ms}`}
            />
          )}

          {escenario?.validacion && (
            <Alerta tono="info" titulo="Validación en la base del módulo">
              {escenario.validacion}
            </Alerta>
          )}
        </>
      )}

      {corrida.resultados.length > 0 && (
        <Tabla titulo="Por usuario" columnas={columnasUsuarios(setFlujoDe)} filas={corrida.resultados} claveFila={(r) => r.usuario} />
      )}

      <FlujoPeticiones idCorrida={corrida.id} resultado={flujoDe} onCerrar={() => setFlujoDe(null)} />
    </div>
  );
};
