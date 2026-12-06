// Forma de los hilos según la diapositiva (índice desde 0).
// Diapositivas impares (1, 3, 5…) cierran el haz; las pares (2, 4, 6…) lo abren,
// y cada apertura es un escalón más grande que la anterior.
// quiet: diapositivas con mucho contenido (diagrama de peticiones) dejan el haz cerrado.
const CLOSED = { spread: 0.04, taper: 0.08 };

export function threadShape(index, quiet = false) {
  const number = index + 1;
  if (quiet || number % 2 === 1) return CLOSED;
  const level = number / 2; // 2 → 1, 4 → 2, 6 → 3…
  return { spread: 0.05 + 0.035 * level, taper: 0.15 + 0.13 * level };
}
