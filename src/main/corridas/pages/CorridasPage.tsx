import { useNavigate } from "react-router";
import { Alerta, Boton, EncabezadoPagina, EstadoVacio, Tabla, type TablaColumna } from "2026-40-ui-react-siamp";
import AddIcon from "@mui/icons-material/Add";
import SpeedIcon from "@mui/icons-material/Speed";
import { fechaHora, segundos } from "@/utils/functions/formato";
import { EstadoCorrida } from "../components/EstadoCorrida";
import { useCorridas } from "../hooks/useCorridas";
import type { CorridaResumida } from "../interfaces/corridas.interface";
import { mensajeDeError } from "../services/corridas.services";

const COLUMNAS: TablaColumna<CorridaResumida>[] = [
  { clave: "inicio", titulo: "Inicio", celda: (c) => fechaHora(c.inicioUtc), ancho: "150px" },
  { clave: "escenario", titulo: "Escenario", celda: (c) => c.nombreEscenario, destacada: true },
  { clave: "ambiente", titulo: "Ambiente", celda: (c) => c.nombreAmbiente, ancho: "120px" },
  { clave: "estado", titulo: "Estado", celda: (c) => <EstadoCorrida estado={c.estado} />, ancho: "120px" },
  {
    clave: "usuarios",
    titulo: "Usuarios",
    alineacion: "derecha",
    ancho: "110px",
    celda: (c) => (c.estado === "EN_CURSO" ? `${c.avance.terminados} / ${c.avance.total}` : String(c.avance.total)),
  },
  { clave: "completados", titulo: "Completados", alineacion: "derecha", ancho: "120px", celda: (c) => (c.resumen ? String(c.resumen.completados) : "") },
  { clave: "errores", titulo: "Errores inesperados", alineacion: "derecha", ancho: "150px", celda: (c) => (c.resumen ? String(c.resumen.erroresInesperados.length) : "") },
  { clave: "mediana", titulo: "Total (mediana)", alineacion: "derecha", ancho: "140px", celda: (c) => (c.resumen?.completados ? segundos(c.resumen.total.p50) : "") },
];

/** Historial de corridas, la más reciente primero. */
export const CorridasPage = () => {
  const navigate = useNavigate();
  const { data, isLoading, error } = useCorridas();
  const corridas = data?.corridas ?? [];

  const nuevaCorrida = (
    <Boton onClick={() => navigate("/corridas/nueva")} disabled={Boolean(data?.enCurso)}>
      <AddIcon />
      Nueva corrida
    </Boton>
  );

  return (
    <div className="flex flex-col gap-6">
      <EncabezadoPagina
        antetitulo="Pruebas de carga"
        titulo="Corridas"
        descripcion="Cada corrida simula a varias personas usando un módulo al mismo tiempo y mide cuánto tarda cada paso."
        acciones={nuevaCorrida}
      />

      {error && <Alerta tono="error">{mensajeDeError(error)}</Alerta>}
      {data?.enCurso && <Alerta tono="info">Hay una corrida en curso. Al terminar podrá iniciar otra.</Alerta>}

      {!isLoading && corridas.length === 0 ? (
        <EstadoVacio
          icono={<SpeedIcon />}
          titulo="Aún no hay corridas"
          descripcion="Lance la primera para medir cuánto tarda el registro con varios usuarios a la vez."
          accion={nuevaCorrida}
        />
      ) : (
        <Tabla
          etiqueta="Corridas"
          columnas={COLUMNAS}
          filas={corridas}
          claveFila={(c) => c.id}
          cargando={isLoading}
          onClickFila={(c) => navigate(`/corridas/${c.id}`)}
          claseFila={(c) => (c.estado === "EN_CURSO" ? "bg-mp-info-soft" : undefined)}
        />
      )}
    </div>
  );
};
