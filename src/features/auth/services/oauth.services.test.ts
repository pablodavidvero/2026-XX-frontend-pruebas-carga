import axios from "axios";
import CryptoJS from "crypto-js";
import { aSesion, iniciarSesionSso } from "./oauth.services";

vi.mock("axios", () => ({ default: { post: vi.fn() } }));
vi.mock("@/utils/constants/config/envConfig", () => ({
  ENV: {
    VITE_BACKEND_OAUTH: "https://sso-de.mp.gob.gt/oauth",
    VITE_TAG_SYSTEM: "8urA",
    VITE_USER_OAUTH: "oauth_x",
    VITE_PASS_OAUTH: "clave_x",
    VITE_CRYPTO_KEY: "frase",
  },
}));

describe("aSesion", () => {
  it("toma el CUI, el nombre y el vencimiento del token", () => {
    const sesion = aSesion({
      accessToken: "tok",
      accessTokenExpiresAt: "2026-11-24T18:00:00.000Z",
      user: { id: "1111111111199", info: { cui: "1111111111199", name: "Persona de Prueba" } },
    });
    expect(sesion).toEqual({ accessToken: "tok", cui: "1111111111199", nombre: "Persona de Prueba", vence: new Date("2026-11-24T18:00:00.000Z").getTime() });
  });

  it("sin vencimiento ni nombre usa una jornada y el CUI", () => {
    const antes = Date.now();
    const sesion = aSesion({ accessToken: "tok", user: { id: "123" } });
    expect(sesion.nombre).toBe("123");
    expect(sesion.vence).toBeGreaterThan(antes);
  });
});

describe("iniciarSesionSso", () => {
  it("envía usuario y clave como el portal y descifra el token", async () => {
    const token = CryptoJS.AES.encrypt(JSON.stringify({ accessToken: "tok", user: { id: "1", info: { cui: "1", name: "P" } } }), "frase").toString();
    vi.mocked(axios.post).mockResolvedValue({ data: { valid: true, msg: "ok", token } });

    const sesion = await iniciarSesionSso("1", "c");

    expect(sesion).toMatchObject({ accessToken: "tok", cui: "1", nombre: "P" });
    const [url, cuerpo, config] = vi.mocked(axios.post).mock.calls[0];
    expect(url).toBe("https://sso-de.mp.gob.gt/oauth/user/token");
    expect(String(cuerpo)).toBe("username=1&password=c&grant_type=password");
    expect(config?.headers).toMatchObject({ system: "8urA" });
    expect(config?.auth).toEqual({ username: "oauth_x", password: "clave_x" });
  });

  it("propaga el mensaje del SSO cuando no es válido", async () => {
    vi.mocked(axios.post).mockResolvedValue({ data: { valid: false, msg: "Credenciales inválidas" } });
    await expect(iniciarSesionSso("1", "mala")).rejects.toThrow("Credenciales inválidas");
  });
});
