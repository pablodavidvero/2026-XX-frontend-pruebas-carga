import { useState } from "react";
import { useNavigate } from "react-router";
import { iniciarSesionSso } from "../services/oauth.services";
import { useSesion } from "../store/sesion.context";

/** Lo único que el formulario necesita del evento de envío. */
type EventoEnvio = { preventDefault: () => void };

/** Largo del CUI guatemalteco. */
export const LARGO_CUI = 13;

/** Deja solo dígitos y corta al largo del CUI. */
export const soloDigitosDeCui = (texto: string) => texto.replace(/\D/g, "").slice(0, LARGO_CUI);

export const MENSAJES = {
  CUI_INCOMPLETO: `Ingrese los ${LARGO_CUI} dígitos de su CUI.`,
  CLAVE_REQUERIDA: "Ingrese su contraseña.",
  ERROR_GENERAL: "No fue posible iniciar sesión. Verifique sus credenciales e intente de nuevo.",
} as const;

/** Mensaje del SSO si viene en la respuesta; si no, el general. */
const mensajeDe = (error: unknown): string => {
  if (axiosConMensaje(error)) return error.response.data.msg;
  if (error instanceof Error && error.message && !/network|timeout|status code/i.test(error.message)) return error.message;
  return MENSAJES.ERROR_GENERAL;
};

const axiosConMensaje = (error: unknown): error is { response: { data: { msg: string } } } =>
  typeof error === "object" &&
  error !== null &&
  typeof (error as { response?: { data?: { msg?: unknown } } }).response?.data?.msg === "string";

/** Estado y envío del formulario de acceso; la presentación vive en `LoginForm`. */
export const useLoginForm = () => {
  const navigate = useNavigate();
  const { iniciar } = useSesion();
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [errores, setErrores] = useState<{ usuario?: string; clave?: string; general?: string }>({});
  const [enviando, setEnviando] = useState(false);

  const onSubmit = async (evento: EventoEnvio) => {
    evento.preventDefault();
    const nuevos: typeof errores = {};
    if (usuario.length !== LARGO_CUI) nuevos.usuario = MENSAJES.CUI_INCOMPLETO;
    if (!clave) nuevos.clave = MENSAJES.CLAVE_REQUERIDA;
    setErrores(nuevos);
    if (nuevos.usuario || nuevos.clave) return;

    setEnviando(true);
    try {
      iniciar(await iniciarSesionSso(usuario, clave));
      navigate("/", { replace: true });
    } catch (error) {
      setErrores({ general: mensajeDe(error) });
    } finally {
      setEnviando(false);
    }
  };

  return {
    usuario,
    clave,
    errores,
    enviando,
    onCambiarUsuario: (texto: string) => setUsuario(soloDigitosDeCui(texto)),
    onCambiarClave: setClave,
    onSubmit,
  };
};
