import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';
import { animarResorte, bandaElastica, proyectarMomento } from '../lib/resorte.js';
import { IconoCerrar } from './Iconos.jsx';

const ModalCerrarContext = createContext(null);

export function BotonCancelarModal({
  onCerrar,
  disabled,
  className = '',
  children = 'Cancelar',
}) {
  const cerrarModal = useContext(ModalCerrarContext);
  return (
    <button
      type="button"
      onClick={cerrarModal ?? onCerrar}
      disabled={disabled}
      className={className}
    >
      {children}
    </button>
  );
}

export default function Modal({
  titulo,
  subtitulo,
  onCerrar,
  children,
  etiqueta,
  cerrable = true,
}) {
  const idTitulo = useId();
  const fondoRef = useRef(null);
  const hojaRef = useRef(null);
  const cabeceraRef = useRef(null);
  const cuerpoRef = useRef(null);

  const resorteRef = useRef(null);
  const posicionRef = useRef(0);
  const velocidadRef = useRef(0);
  const cerrandoRef = useRef(false);
  const cerrableRef = useRef(cerrable);
  const onCerrarRef = useRef(onCerrar);

  cerrableRef.current = cerrable;
  onCerrarRef.current = onCerrar;

  const esMovil = () =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;

  const prefiereMovimientoReducido = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const aplicarProgresoMovil = useCallback((y, alto) => {
    posicionRef.current = y;
    const hoja = hojaRef.current;
    const fondo = fondoRef.current;
    if (hoja) {
      hoja.style.transform = `translate3d(0, ${y}px, 0)`;
      hoja.style.opacity = '1';
    }
    if (fondo) {
      const progreso = alto > 0 ? Math.max(0, Math.min(1, 1 - y / alto)) : 1;
      fondo.style.opacity = String(progreso);
    }
  }, []);

  const aplicarProgresoEscritorio = useCallback((p) => {
    posicionRef.current = p;
    const hoja = hojaRef.current;
    const fondo = fondoRef.current;
    const clamped = Math.max(0, Math.min(1, p));
    if (hoja) {
      const escala = 0.96 + 0.04 * clamped;
      hoja.style.transform = `scale(${escala})`;
      hoja.style.opacity = String(clamped);
    }
    if (fondo) {
      fondo.style.opacity = String(clamped);
    }
  }, []);

  const cancelarResorte = useCallback(() => {
    if (!resorteRef.current) return null;
    const estado = resorteRef.current.cancelar();
    resorteRef.current = null;
    return estado;
  }, []);

  const iniciarResorteMovil = useCallback(
    (desde, hacia, { velocidadInicial = 0, respuesta = 0.34, alTerminar } = {}) => {
      cancelarResorte();
      const alto = hojaRef.current?.getBoundingClientRect().height || 440;
      resorteRef.current = animarResorte({
        desde,
        hacia,
        velocidadInicial,
        respuesta,
        amortiguacion: 1.0,
        enCuadro: (pos, vel) => {
          velocidadRef.current = vel;
          aplicarProgresoMovil(pos, alto);
        },
        alTerminar: () => {
          resorteRef.current = null;
          velocidadRef.current = 0;
          alTerminar?.();
        },
      });
    },
    [aplicarProgresoMovil, cancelarResorte],
  );

  const cerrarConAnimacion = useCallback(() => {
    if (!cerrableRef.current || cerrandoRef.current) return;
    cerrandoRef.current = true;

    if (prefiereMovimientoReducido()) {
      cancelarResorte();
      if (hojaRef.current) {
        hojaRef.current.style.transition = 'opacity 160ms ease';
        hojaRef.current.style.opacity = '0';
      }
      if (fondoRef.current) {
        fondoRef.current.style.transition = 'opacity 160ms ease';
        fondoRef.current.style.opacity = '0';
      }
      window.setTimeout(() => onCerrarRef.current(), 160);
      return;
    }

    if (esMovil()) {
      const alto = hojaRef.current?.getBoundingClientRect().height || 440;
      const estadoVivo = cancelarResorte();
      const desde = estadoVivo ? estadoVivo.posicion : posicionRef.current;
      const velocidad = estadoVivo ? estadoVivo.velocidad : velocidadRef.current;
      iniciarResorteMovil(desde, alto, {
        velocidadInicial: Math.max(velocidad, 0),
        respuesta: 0.26,
        alTerminar: () => onCerrarRef.current(),
      });
      return;
    }

    const estadoVivo = cancelarResorte();
    const desde = estadoVivo ? estadoVivo.posicion : posicionRef.current;
    resorteRef.current = animarResorte({
      desde,
      hacia: 0,
      velocidadInicial: 0,
      respuesta: 0.24,
      amortiguacion: 1.0,
      enCuadro: (pos) => aplicarProgresoEscritorio(pos),
      alTerminar: () => {
        resorteRef.current = null;
        onCerrarRef.current();
      },
    });
  }, [aplicarProgresoEscritorio, cancelarResorte, iniciarResorteMovil]);

  useLayoutEffect(() => {
    if (prefiereMovimientoReducido()) {
      if (hojaRef.current) {
        hojaRef.current.style.opacity = '0';
        requestAnimationFrame(() => {
          if (hojaRef.current) {
            hojaRef.current.style.transition = 'opacity 180ms ease';
            hojaRef.current.style.opacity = '1';
          }
        });
      }
      if (fondoRef.current) {
        fondoRef.current.style.opacity = '0';
        requestAnimationFrame(() => {
          if (fondoRef.current) {
            fondoRef.current.style.transition = 'opacity 180ms ease';
            fondoRef.current.style.opacity = '1';
          }
        });
      }
      return undefined;
    }

    if (esMovil()) {
      const alto = hojaRef.current?.getBoundingClientRect().height || 440;
      aplicarProgresoMovil(alto, alto);
      iniciarResorteMovil(alto, 0, { respuesta: 0.36 });
    } else {
      aplicarProgresoEscritorio(0);
      resorteRef.current = animarResorte({
        desde: 0,
        hacia: 1,
        respuesta: 0.3,
        amortiguacion: 1.0,
        enCuadro: (pos) => aplicarProgresoEscritorio(pos),
        alTerminar: () => {
          resorteRef.current = null;
        },
      });
    }

    return () => {
      cancelarResorte();
    };
  }, [aplicarProgresoEscritorio, aplicarProgresoMovil, cancelarResorte, iniciarResorteMovil]);

  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function alPresionar(e) {
      if (e.key === 'Escape') cerrarConAnimacion();
    }
    document.addEventListener('keydown', alPresionar);

    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener('keydown', alPresionar);
    };
  }, [cerrarConAnimacion]);

  // Seguimiento 1:1 e interrumpible para arrastre vertical en móvil.
  useEffect(() => {
    const hoja = hojaRef.current;
    if (!hoja) return undefined;

    let activo = false;
    let arrastrando = false;
    let enCabecera = false;
    let pointerId = null;
    let inicioY = 0;
    let baseY = 0;
    let historial = [];

    function esInteractivo(target) {
      return Boolean(target?.closest?.('button, input, textarea, select, a, label'));
    }

    function alBajar(e) {
      if (!esMovil() || prefiereMovimientoReducido()) return;
      if (e.button !== undefined && e.button !== 0) return;

      enCabecera = Boolean(cabeceraRef.current?.contains(e.target));
      if (esInteractivo(e.target)) return;

      const cuerpo = cuerpoRef.current;
      if (!enCabecera && cuerpo && cuerpo.scrollTop > 0) return;

      const estadoVivo = cancelarResorte();
      cerrandoRef.current = false;
      activo = true;
      arrastrando = false;
      pointerId = e.pointerId;
      inicioY = e.clientY;
      baseY = estadoVivo ? estadoVivo.posicion : posicionRef.current;
      historial = [{ y: e.clientY, t: performance.now() }];

      if (enCabecera) {
        try {
          hoja.setPointerCapture(pointerId);
        } catch {
          // Algunos navegadores sintetizan eventos sin puntero capturable.
        }
      }
    }

    function alMover(e) {
      if (!activo || e.pointerId !== pointerId) return;
      const dy = e.clientY - inicioY;

      if (!arrastrando) {
        if (enCabecera) {
          if (Math.abs(dy) < 6) return;
          arrastrando = true;
        } else {
          if (dy < -6) {
            activo = false;
            return;
          }
          if (dy < 10) return;
          const cuerpo = cuerpoRef.current;
          if (cuerpo && cuerpo.scrollTop > 0) {
            activo = false;
            return;
          }
          arrastrando = true;
          try {
            hoja.setPointerCapture(pointerId);
          } catch {
            // Ignora si el puntero ya no está activo.
          }
        }
      }

      const ahora = performance.now();
      historial.push({ y: e.clientY, t: ahora });
      historial = historial.filter((p) => ahora - p.t <= 100);

      const alto = hoja.getBoundingClientRect().height || 440;
      const bruto = baseY + dy;
      const yActual = bruto < 0 ? bandaElastica(bruto, 280, 0.55) : bruto;
      aplicarProgresoMovil(yActual, alto);
    }

    function calcularVelocidad() {
      if (historial.length < 2) return 0;
      const primero = historial[0];
      const ultimo = historial[historial.length - 1];
      const dt = (ultimo.t - primero.t) / 1000;
      if (dt <= 0.004) return 0;
      return (ultimo.y - primero.y) / dt;
    }

    function alSoltar(e) {
      if (!activo || e.pointerId !== pointerId) return;
      activo = false;

      try {
        if (hoja.hasPointerCapture(pointerId)) hoja.releasePointerCapture(pointerId);
      } catch {
        // Sin captura activa.
      }

      if (!arrastrando) {
        if (posicionRef.current > 0.5) {
          iniciarResorteMovil(posicionRef.current, 0, { respuesta: 0.32 });
        }
        return;
      }

      arrastrando = false;
      const alto = hoja.getBoundingClientRect().height || 440;
      const velocidad = calcularVelocidad();
      const yActual = posicionRef.current;

      if (!cerrableRef.current) {
        iniciarResorteMovil(yActual, 0, { velocidadInicial: velocidad, respuesta: 0.3 });
        return;
      }

      const proyectado = yActual + proyectarMomento(velocidad, 0.996);
      const umbral = alto * 0.35;

      if (proyectado > umbral && yActual > 0) {
        cerrandoRef.current = true;
        iniciarResorteMovil(yActual, alto, {
          velocidadInicial: velocidad,
          respuesta: 0.26,
          alTerminar: () => onCerrarRef.current(),
        });
      } else {
        iniciarResorteMovil(yActual, 0, {
          velocidadInicial: velocidad,
          respuesta: 0.32,
        });
      }
    }

    hoja.addEventListener('pointerdown', alBajar);
    hoja.addEventListener('pointermove', alMover);
    hoja.addEventListener('pointerup', alSoltar);
    hoja.addEventListener('pointercancel', alSoltar);

    return () => {
      hoja.removeEventListener('pointerdown', alBajar);
      hoja.removeEventListener('pointermove', alMover);
      hoja.removeEventListener('pointerup', alSoltar);
      hoja.removeEventListener('pointercancel', alSoltar);
    };
  }, [aplicarProgresoMovil, cancelarResorte, iniciarResorteMovil]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        ref={fondoRef}
        className="absolute inset-0 bg-black/40 backdrop-blur-[3px]"
        onClick={cerrarConAnimacion}
        aria-hidden="true"
      />
      <div
        ref={hojaRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[38px] bg-superficie shadow-[var(--shadow-elevada)] ring-1 ring-separador will-change-transform sm:max-w-lg sm:rounded-[28px]"
      >
        <div ref={cabeceraRef} className="shrink-0 touch-none select-none">
          <div className="flex justify-center pt-2.5 sm:hidden">
            <span className="h-1 w-10 rounded-full bg-texto-tenue/40" aria-hidden="true" />
          </div>

          <div className="flex items-start gap-3 px-5 pb-3 pt-3">
            <div className="min-w-0 flex-1">
              {etiqueta && (
                <p className="text-[12px] font-medium text-texto-tenue">{etiqueta}</p>
              )}
              <h2 id={idTitulo} className="truncate text-[20px] font-semibold tracking-tight">
                {titulo}
              </h2>
              {subtitulo && (
                <p className="mt-0.5 truncate text-[13px] text-texto-suave">{subtitulo}</p>
              )}
            </div>
            <button
              type="button"
              onClick={cerrarConAnimacion}
              aria-label="Cerrar"
              className="-mr-1.5 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[transform,opacity] duration-150 active:scale-95"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-relleno text-texto-suave">
                <IconoCerrar className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>

        <div
          ref={cuerpoRef}
          className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1"
        >
          <ModalCerrarContext.Provider value={cerrarConAnimacion}>
            {children}
          </ModalCerrarContext.Provider>
        </div>
      </div>
    </div>
  );
}
