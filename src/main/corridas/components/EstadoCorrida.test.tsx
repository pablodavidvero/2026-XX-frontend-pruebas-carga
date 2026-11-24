import { render, screen } from "@testing-library/react";
import { EstadoCorrida } from "./EstadoCorrida";

describe("EstadoCorrida", () => {
  it.each([
    ["EN_CURSO", "En curso"],
    ["TERMINADA", "Terminada"],
    ["FALLIDA", "Fallida"],
  ] as const)("muestra %s como %s", (estado, texto) => {
    render(<EstadoCorrida estado={estado} />);
    expect(screen.getByText(texto)).toBeInTheDocument();
  });
});
