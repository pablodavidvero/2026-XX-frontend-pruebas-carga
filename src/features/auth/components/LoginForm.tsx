import { Alerta, Boton, CampoTexto } from "2026-40-ui-react-siamp";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import { ENV } from "@/utils/constants/config/envConfig";
import { LARGO_CUI, useLoginForm } from "../hooks/useLoginForm";

/** Etiqueta de los campos del acceso, en versalitas grises como en el portal. */
const ETIQUETA = "mb-[7px] block text-[10.5px] font-bold uppercase tracking-[0.13em] text-mp-ink-muted";

/**
 * Formulario de inicio de sesión: CUI y contraseña del SSO institucional, el
 * mismo acceso que el portal de Servicios MP.
 */
export const LoginForm = () => {
  const { usuario, clave, errores, enviando, onCambiarUsuario, onCambiarClave, onSubmit } = useLoginForm();

  return (
    <div className="w-full">
      <h2 className="text-h1 font-bold tracking-[-0.02em] text-mp-primary-900">Iniciar sesión</h2>
      <p className="mt-[7px] text-[13.5px] leading-[1.5] text-mp-ink-muted">
        Ingrese con las credenciales de su cuenta institucional. Esta herramienta es de uso interno del equipo de desarrollo.
      </p>

      <form onSubmit={onSubmit} className="mt-[26px] flex flex-col" noValidate>
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="login-cui" className={ETIQUETA}>
              CUI
            </label>
            <CampoTexto
              id="login-cui"
              name="username"
              valor={usuario}
              onCambiar={onCambiarUsuario}
              error={errores.usuario}
              inputMode="numeric"
              maxLength={LARGO_CUI}
              autoComplete="username"
              spellCheck={false}
              iconoInicio={<PersonOutlinedIcon />}
            />
          </div>

          <div>
            <label htmlFor="login-contrasena" className={ETIQUETA}>
              Contraseña
            </label>
            <CampoTexto
              id="login-contrasena"
              name="password"
              tipo="password"
              valor={clave}
              onCambiar={onCambiarClave}
              error={errores.clave}
              autoComplete="current-password"
              iconoInicio={<LockOutlinedIcon />}
            />
          </div>
        </div>

        {errores.general && (
          <Alerta tono="error" className="mt-4">
            {errores.general}
          </Alerta>
        )}

        {ENV.VITE_URL_RECOVERY_PASSWORD && (
          <a href={ENV.VITE_URL_RECOVERY_PASSWORD} className="mt-3.5 self-center text-[12.5px] font-semibold text-mp-primary-900 hover:underline">
            ¿Olvidó su contraseña?
          </a>
        )}

        <Boton type="submit" fullWidth loading={enviando} className="mt-[26px] min-h-[52px]">
          Iniciar sesión
          <ArrowForwardIcon />
        </Boton>
      </form>
    </div>
  );
};
