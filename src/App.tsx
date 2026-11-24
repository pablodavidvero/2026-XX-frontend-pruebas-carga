import { createTheme, ThemeProvider } from "@mui/material";
import GlobalStyles from "@mui/material/GlobalStyles";
import { StyledEngineProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { THEME_MUI_MP } from "2026-40-ui-react-siamp/config";
import { SesionSiampProvider } from "2026-47-sesion-react-siamp";
import { Toaster } from "sonner";
import { AppRoutes } from "./features/router/routes";
import { ENV } from "./utils/constants/config/envConfig";

// El tema y la tipografía institucional provienen de la librería SIAMP vigente.
const theme = createTheme(THEME_MUI_MP, {
  typography: {
    fontFamily: "'Montserrat', 'Helvetica Neue', Helvetica, Arial, sans-serif",
  },
  components: {
    MuiModal: { defaultProps: { disableScrollLock: true } },
    MuiPopover: { defaultProps: { disableScrollLock: true } },
  },
});

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

/**
 * Credenciales del cliente OAuth con el que entra quien usa la herramienta.
 * El paquete de sesión no lee el entorno de quien lo consume; se le pasan desde aquí.
 */
const CLIENTE_OAUTH = {
  urlOauth: ENV.VITE_BACKEND_OAUTH,
  tagSistema: ENV.VITE_TAG_SYSTEM,
  usuario: ENV.VITE_USER_OAUTH,
  clave: ENV.VITE_PASS_OAUTH,
  llaveCripto: ENV.VITE_CRYPTO_KEY,
};

/** De dónde sale la fotografía de la persona, la misma fuente que usa el portal. */
const PERFIL_EMPLEADO = { urlPerfilEmpleado: ENV.VITE_BACKEND_RRHH_PERFIL };

/**
 * La herramienta se arma como un módulo especializado que corre por su cuenta:
 * la sesión la resuelve `2026-47-sesion-react-siamp` en modo independiente
 * (login, rol, vigilancia del token y reingreso al caducar). Mientras no haya
 * sesión el paquete muestra su propio acceso y no monta las pantallas.
 */
function App() {
  return (
    <ThemeProvider theme={theme}>
      <StyledEngineProvider enableCssLayer>
        <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
        <Toaster richColors position="top-right" closeButton />
        <QueryClientProvider client={queryClient}>
          <SesionSiampProvider
            modo="independiente"
            tagModulo={ENV.VITE_TAG_SYSTEM}
            nombreModulo="Pruebas de carga"
            oauth={CLIENTE_OAUTH}
            perfil={PERFIL_EMPLEADO}
          >
            <AppRoutes />
          </SesionSiampProvider>
        </QueryClientProvider>
      </StyledEngineProvider>
    </ThemeProvider>
  );
}

export default App;
