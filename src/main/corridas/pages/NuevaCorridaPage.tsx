import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Alerta, Boton, CampoTexto, Cargador, Combo, EncabezadoPagina, Tarjeta } from "2026-40-ui-react-siamp";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { EstadoEscenario } from "../components/EstadoEscenario";
import { ReinicioEscenario } from "../components/ReinicioEscenario";
import { useAmbientes, useEscenarios, useIniciarCorrida } from "../hooks/useCorridas";
import { mensajeDeError } from "../services/corridas.services";
import { armarCorrida, enteroONada, type CamposCorrida } from "../utils/armarCorrida";

/** Formulario para lanzar una corrida: escenario, ambiente, usuarios, mezcla de variantes y tiempos. */
export const NuevaCorridaPage = () => {
  const navigate = useNavigate();
  const escenarios = useEscenarios();
  const ambientes = useAmbientes();
  const iniciar = useIniciarCorrida();

  const [idEscenario, setIdEscenario] = useState<string | null>(null);
  const [idAmbiente, setIdAmbiente] = useState<string | null>(null);
  const [campos, setCampos] = useState<CamposCorrida>({ cantidadUsuarios: "", rampaSegundos: "0", pausaMinMs: "2000", pausaMaxMs: "8000" });
  const [pesos, setPesos] = useState<Record<string, string>>({});
  const [opciones, setOpciones] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const escenario = useMemo(() => escenarios.data?.find((e) => e.id === idEscenario) ?? null, [escenarios.data, idEscenario]);

  // Con un solo escenario se elige solo; al cambiarlo, la mezcla y las opciones vuelven a sus valores por defecto.
  useEffect(() => {
    if (!idEscenario && escenarios.data?.length === 1) setIdEscenario(escenarios.data[0].id);
  }, [escenarios.data, idEscenario]);
  useEffect(() => {
    if (!escenario) return;
    setPesos(Object.fromEntries(escenario.mezclaPorDefecto.map((m) => [m.variante, String(m.peso)])));
    setOpciones(Object.fromEntries(escenario.opciones.map((o) => [o.id, String(o.porDefecto)])));
    setIdAmbiente((actual) => (actual && escenario.ambientes.includes(actual) ? actual : (escenario.ambientes[0] ?? null)));
  }, [escenario]);

  const opcionesAmbiente = (ambientes.data ?? [])
    .filter((a) => !escenario || escenario.ambientes.includes(a.id))
    .map((a) => ({ valor: a.id, etiqueta: a.nombre, descripcion: `${a.usuariosPrueba} usuarios de prueba · ${a.urlOauth}` }));
  const ambienteElegido = ambientes.data?.find((a) => a.id === idAmbiente);
  const nombreAmbiente = ambienteElegido?.nombre;
  const usuariosDisponibles = ambienteElegido?.usuariosPrueba;
  const sumaPesos = Object.values(pesos).reduce((suma, peso) => suma + (enteroONada(peso) ?? 0), 0);

  const onSubmit = (evento: { preventDefault: () => void }) => {
    evento.preventDefault();
    if (!escenario || !idAmbiente) {
      setError("Elija el escenario y el ambiente.");
      return;
    }
    if (sumaPesos <= 0) {
      setError("Asigne peso a al menos una variante.");
      return;
    }
    setError(null);
    iniciar.mutate(armarCorrida(escenario, idAmbiente, campos, pesos, opciones), {
      onSuccess: (corrida) => navigate(`/corridas/${corrida.id}`),
      onError: (e) => setError(mensajeDeError(e)),
    });
  };

  const campo = (clave: keyof typeof campos) => (valor: string) => setCampos((actual) => ({ ...actual, [clave]: valor }));

  if (escenarios.isLoading || ambientes.isLoading) return <Cargador bloque texto="Cargando escenarios…" />;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <EncabezadoPagina
        antetitulo="Pruebas de carga"
        titulo="Nueva corrida"
        descripcion="Elija qué probar, dónde y con cuántas personas. Cada usuario de prueba entra al SSO por su cuenta."
        acciones={
          <>
            <Boton variante="texto" onClick={() => navigate("/")}>
              Cancelar
            </Boton>
            <Boton type="submit" loading={iniciar.isPending} disabled={!escenario || !idAmbiente}>
              <PlayArrowIcon />
              Iniciar corrida
            </Boton>
          </>
        }
      />

      {(escenarios.error || ambientes.error) && <Alerta tono="error">{mensajeDeError(escenarios.error ?? ambientes.error)}</Alerta>}
      {error && <Alerta tono="error">{error}</Alerta>}

      <Tarjeta titulo="Qué y dónde">
        <div className="grid gap-4 md:grid-cols-2">
          <Combo
            etiqueta="Escenario"
            opciones={(escenarios.data ?? []).map((e) => ({ valor: e.id, etiqueta: e.nombre, descripcion: e.modulo.nombre }))}
            valor={idEscenario}
            onCambiar={setIdEscenario}
            requerido
            limpiable={false}
            buscable={false}
          />
          <Combo
            etiqueta="Ambiente"
            opciones={opcionesAmbiente}
            valor={idAmbiente}
            onCambiar={setIdAmbiente}
            requerido
            limpiable={false}
            buscable={false}
            pista="Solo local, DE y ST; nunca producción."
          />
        </div>
        {escenario && <p className="mt-4 text-sm leading-relaxed text-mp-ink-muted">{escenario.descripcion}</p>}
      </Tarjeta>

      {escenario && (
        <>
          <Tarjeta titulo="Usuarios y ritmo" descripcion="Las pausas simulan el tiempo que una persona tarda entre un paso y otro.">
            <div className="grid gap-4 md:grid-cols-4">
              <CampoTexto
                etiqueta="Usuarios"
                valor={campos.cantidadUsuarios}
                onCambiar={campo("cantidadUsuarios")}
                inputMode="numeric"
                pista={
                  usuariosDisponibles === undefined
                    ? "Vacío: todos los disponibles"
                    : `Vacío: todos. Hay ${usuariosDisponibles} usuarios de prueba en ${nombreAmbiente}.`
                }
              />
              <CampoTexto etiqueta="Rampa (segundos)" valor={campos.rampaSegundos} onCambiar={campo("rampaSegundos")} inputMode="numeric" pista="0: todos a la vez" />
              <CampoTexto etiqueta="Pausa mínima (ms)" valor={campos.pausaMinMs} onCambiar={campo("pausaMinMs")} inputMode="numeric" />
              <CampoTexto etiqueta="Pausa máxima (ms)" valor={campos.pausaMaxMs} onCambiar={campo("pausaMaxMs")} inputMode="numeric" />
            </div>
          </Tarjeta>

          <Tarjeta
            titulo="Mezcla de variantes"
            descripcion={`Peso de cada comportamiento. Los usuarios se reparten en proporción (suma actual: ${sumaPesos}).`}
          >
            <div className="grid gap-4 md:grid-cols-2">
              {escenario.variantes.map((variante) => (
                <div key={variante.id} className="flex items-start gap-3 rounded-lg border border-mp-line p-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{variante.nombre}</p>
                    <p className="text-sm text-mp-ink-muted">{variante.descripcion}</p>
                  </div>
                  <CampoTexto
                    aria-label={`Peso de ${variante.nombre}`}
                    valor={pesos[variante.id] ?? ""}
                    onCambiar={(valor) => setPesos((actual) => ({ ...actual, [variante.id]: valor }))}
                    inputMode="numeric"
                    tamano="sm"
                    classNameContenedor="w-24 shrink-0"
                  />
                </div>
              ))}
            </div>
          </Tarjeta>

          {escenario.opciones.length > 0 && (
            <Tarjeta titulo="Opciones del escenario">
              <div className="grid gap-4 md:grid-cols-3">
                {escenario.opciones.map((opcion) => (
                  <CampoTexto
                    key={opcion.id}
                    etiqueta={opcion.nombre}
                    valor={opciones[opcion.id] ?? ""}
                    onCambiar={(valor) => setOpciones((actual) => ({ ...actual, [opcion.id]: valor }))}
                    inputMode={opcion.tipo === "numero" ? "numeric" : undefined}
                    pista={opcion.descripcion}
                  />
                ))}
              </div>
            </Tarjeta>
          )}

          <Tarjeta
            titulo="Estado del módulo"
            descripcion="Lo que el módulo informa de sí mismo en el ambiente elegido, consultado con un usuario de prueba; si no está listo, reinicie el escenario antes de lanzar la corrida."
          >
            <EstadoEscenario escenario={escenario} ambiente={idAmbiente} />
          </Tarjeta>

          <Tarjeta
            titulo="Antes de repetir una corrida"
            descripcion="Cada persona de prueba completa el proceso una sola vez; para volver a correr hay que reiniciar el escenario en el módulo."
          >
            <ReinicioEscenario escenario={escenario} ambiente={idAmbiente} nombreAmbiente={nombreAmbiente} />
          </Tarjeta>
        </>
      )}
    </form>
  );
};
