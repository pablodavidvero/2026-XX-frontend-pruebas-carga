import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { SesionProvider } from "../store/SesionProvider";
import { leerSesion } from "../store/sesion.store";
import * as oauth from "../services/oauth.services";
import { MENSAJES } from "../hooks/useLoginForm";
import { LoginForm } from "./LoginForm";

vi.mock("../services/oauth.services");

const renderizar = () =>
  render(
    <SesionProvider>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/" element={<p>Inicio</p>} />
        </Routes>
      </MemoryRouter>
    </SesionProvider>
  );

describe("LoginForm", () => {
  it("exige el CUI completo y la contraseña antes de enviar", async () => {
    renderizar();
    await userEvent.type(screen.getByLabelText("CUI"), "12ab34");
    await userEvent.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    expect(screen.getByLabelText("CUI")).toHaveValue("1234");
    expect(screen.getByText(MENSAJES.CUI_INCOMPLETO)).toBeInTheDocument();
    expect(screen.getByText(MENSAJES.CLAVE_REQUERIDA)).toBeInTheDocument();
    expect(oauth.iniciarSesionSso).not.toHaveBeenCalled();
  });

  it("con credenciales válidas guarda la sesión y va al inicio", async () => {
    vi.mocked(oauth.iniciarSesionSso).mockResolvedValue({ accessToken: "tok", cui: "1111111111199", nombre: "P", vence: Date.now() + 1000 });
    renderizar();
    await userEvent.type(screen.getByLabelText("CUI"), "1111111111199");
    await userEvent.type(screen.getByLabelText("Contraseña"), "clave");
    await userEvent.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    await waitFor(() => expect(screen.getByText("Inicio")).toBeInTheDocument());
    expect(oauth.iniciarSesionSso).toHaveBeenCalledWith("1111111111199", "clave");
    expect(leerSesion()?.cui).toBe("1111111111199");
  });

  it("muestra el mensaje del SSO cuando rechaza", async () => {
    vi.mocked(oauth.iniciarSesionSso).mockRejectedValue(new Error("Usuario bloqueado"));
    renderizar();
    await userEvent.type(screen.getByLabelText("CUI"), "1111111111199");
    await userEvent.type(screen.getByLabelText("Contraseña"), "clave");
    await userEvent.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    expect(await screen.findByText("Usuario bloqueado")).toBeInTheDocument();
  });

  it("ante un error de red muestra el mensaje general", async () => {
    vi.mocked(oauth.iniciarSesionSso).mockRejectedValue(new Error("Network Error"));
    renderizar();
    await userEvent.type(screen.getByLabelText("CUI"), "1111111111199");
    await userEvent.type(screen.getByLabelText("Contraseña"), "clave");
    await userEvent.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    expect(await screen.findByText(MENSAJES.ERROR_GENERAL)).toBeInTheDocument();
  });
});
