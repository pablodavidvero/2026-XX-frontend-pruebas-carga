import { createTheme, ThemeProvider } from "@mui/material";
import GlobalStyles from "@mui/material/GlobalStyles";
import { StyledEngineProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { THEME_MUI_MP } from "2026-40-ui-react-siamp/config";
import { Toaster } from "sonner";
import { SesionProvider } from "./features/auth/store/SesionProvider";
import { AppRoutes } from "./features/router/routes";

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

function App() {
  return (
    <ThemeProvider theme={theme}>
      <StyledEngineProvider enableCssLayer>
        <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
        <Toaster richColors position="top-right" closeButton />
        <QueryClientProvider client={queryClient}>
          <SesionProvider>
            <AppRoutes />
          </SesionProvider>
        </QueryClientProvider>
      </StyledEngineProvider>
    </ThemeProvider>
  );
}

export default App;
