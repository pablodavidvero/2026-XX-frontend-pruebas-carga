import CryptoJS from "crypto-js";
import { descifrarToken } from "./crypto.function";

describe("descifrarToken", () => {
  it("recupera el objeto cifrado con la misma frase", () => {
    const cifrado = CryptoJS.AES.encrypt(JSON.stringify({ accessToken: "abc" }), "frase").toString();
    expect(descifrarToken<{ accessToken: string }>(cifrado, "frase")).toEqual({ accessToken: "abc" });
  });

  it("falla con otra frase o sin llave", () => {
    const cifrado = CryptoJS.AES.encrypt("{}", "frase").toString();
    expect(() => descifrarToken(cifrado, "otra")).toThrow();
    expect(() => descifrarToken(cifrado, "")).toThrow("VITE_CRYPTO_KEY");
  });
});
