/**
 * Primitivas de movimiento fluido basadas en física de resorte:
 * proyección exponencial de momento, resistencia progresiva (rubber-banding)
 * e integrador de resorte parametrizado por (amortiguación, respuesta).
 */

/** Proyecta el punto de reposo a partir de la velocidad de soltura (px/s). */
export function proyectarMomento(velocidadPxSeg, tasaDesaceleracion = 0.996) {
  return ((velocidadPxSeg / 1000) * tasaDesaceleracion) / (1 - tasaDesaceleracion);
}

/** Aplica resistencia progresiva más allá de un límite (rubber-banding). */
export function bandaElastica(exceso, dimension = 320, constante = 0.55) {
  if (dimension <= 0) return 0;
  return (exceso * dimension * constante) / (dimension + constante * Math.abs(exceso));
}

/**
 * Anima un valor escalar mediante un resorte interrumpible en requestAnimationFrame.
 * Conserva la posición y velocidad vivas en cada cuadro para poder re-dirigir sin saltos.
 */
export function animarResorte({
  desde,
  hacia,
  velocidadInicial = 0,
  respuesta = 0.35,
  amortiguacion = 1.0,
  enCuadro,
  alTerminar,
}) {
  let posicion = desde;
  let velocidad = velocidadInicial;
  let rafId = null;
  let ultimoTiempo = null;
  let cancelado = false;

  const omega = (2 * Math.PI) / Math.max(respuesta, 0.05);
  const rigidez = omega * omega;
  const friccion = 2 * amortiguacion * omega;

  function paso(tiempo) {
    if (cancelado) return;
    if (ultimoTiempo === null) {
      ultimoTiempo = tiempo;
      enCuadro(posicion, velocidad);
      rafId = requestAnimationFrame(paso);
      return;
    }

    const dtTotal = Math.min((tiempo - ultimoTiempo) / 1000, 0.032);
    ultimoTiempo = tiempo;

    // Dos subpasos mantienen estabilidad numérica incluso con respuestas rápidas.
    const subpasos = 2;
    const dt = dtTotal / subpasos;
    for (let i = 0; i < subpasos; i++) {
      const desplazamiento = posicion - hacia;
      const aceleracion = -rigidez * desplazamiento - friccion * velocidad;
      velocidad += aceleracion * dt;
      posicion += velocidad * dt;
    }

    const quieto = Math.abs(posicion - hacia) < 0.4 && Math.abs(velocidad) < 4;
    if (quieto) {
      posicion = hacia;
      velocidad = 0;
      enCuadro(hacia, 0);
      alTerminar?.();
      return;
    }

    enCuadro(posicion, velocidad);
    rafId = requestAnimationFrame(paso);
  }

  rafId = requestAnimationFrame(paso);

  return {
    cancelar() {
      cancelado = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      return { posicion, velocidad };
    },
  };
}
