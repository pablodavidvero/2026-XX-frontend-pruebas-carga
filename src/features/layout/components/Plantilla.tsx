import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { AvisoAmbiente, BarraSuperior, MarcaSistema, MenuUsuario } from "2026-40-ui-react-siamp";
import { useSesionSiamp } from "2026-47-sesion-react-siamp";
import { LOGO_MP_OFICIAL } from "@/utils/helpers/cdnHelper";
import { getColorBarraAmbiente, getNombreAmbiente } from "@/utils/helpers/envHelper";

/**
 * Plantilla de las pantallas con sesión: barra superior con la marca, el aviso
 * de ambiente y el menú de usuario, y el contenido centrado debajo. La
 * herramienta tiene pocas pantallas, así que no lleva menú lateral.
 */
export const Plantilla = ({ children }: Readonly<{ children: ReactNode }>) => {
  const sesion = useSesionSiamp();
  const navigate = useNavigate();

  const opciones = sesion.puedeCambiarRol ? [{ key: "cambiar-rol", label: "Cambiar rol", onClick: sesion.cambiarRol }] : [];

  return (
    <div data-section="modulos" className="min-h-screen bg-mp-primary-50/40 text-mp-ink">
      <BarraSuperior
        marca={
          <MarcaSistema
            logo={<img alt="" src={LOGO_MP_OFICIAL} />}
            nombre="Pruebas de carga"
            descripcion="Servicios MP · Ministerio Público"
            onClick={() => navigate("/")}
          />
        }
        herramientas={
          <div className="flex items-center gap-3">
            <AvisoAmbiente ambiente={getNombreAmbiente()} color={getColorBarraAmbiente()} nota="No es producción" />
            <MenuUsuario
              nombre={sesion.identidad.nombre || "Usuario"}
              fotoUrl={sesion.foto || undefined}
              mostrarNombre
              opciones={opciones}
              onCerrarSesion={sesion.cerrarSesion}
              textoCerrarSesion="Cerrar sesión"
            />
          </div>
        }
      />
      <main className="mx-auto w-full max-w-[1240px] px-4 py-6 md:px-8">{children}</main>
    </div>
  );
};
