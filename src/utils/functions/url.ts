/** Quita las barras finales de una URL u origen. */
export const sinBarraFinal = (valor: string): string => {
  let fin = valor.length;
  while (fin > 0 && valor[fin - 1] === "/") fin--;
  return valor.slice(0, fin);
};
