// Teclas en una diapositiva con pasos: avanzar o retroceder un paso antes de cambiar de diapositiva.
// Devuelve el paso nuevo y si hay que mover el carril (dir) o no (0).
export function stepKey(step, dir, count) {
  const next = step + dir;
  if (next >= 0 && next < count) return { step: next, move: 0 };
  return { step, move: dir };
}
