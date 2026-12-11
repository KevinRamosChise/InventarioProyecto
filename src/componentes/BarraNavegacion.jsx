import { useEffect, useState } from 'react';
import {
  IconoCuenta,
  IconoInventario,
  IconoResumen,
  IconoSalir,
} from './Iconos.jsx';
import { Spinner } from './Estados.jsx';

const SECCIONES = [
  { clave: 'inventario', etiqueta: 'Inventario', Icono: IconoInventario },
  { clave: 'resumen', etiqueta: 'Resumen', Icono: IconoResumen },
  { clave: 'cuenta', etiqueta: 'Cuenta', Icono: IconoCuenta },
];

function inicialDe(correo) {
  return (correo ?? '?').trim().charAt(0).toUpperCase() || '?';
}

export default function BarraNavegacion({ vista, onCambiar, sesion, onSalir, saliendo }) {
  const actual = SECCIONES.find((s) => s.clave === vista) ?? SECCIONES[0];
  const correo = sesion?.user?.email ?? '';
  const [desplazado, setDesplazado] = useState(false);

  useEffect(() => {
    function alDesplazar() {
      setDesplazado(window.scrollY > 40);
    }
    alDesplazar();
    window.addEventListener('scroll', alDesplazar, { passive: true });
    return () => window.removeEventListener('scroll', alDesplazar);
  }, [vista]);

  return (
    <>
      {/* Barra superior móvil: revela título y cristal al hacer scroll sobre el título grande */}
      <header
        className={`pt-seguro sticky top-0 z-30 transition-colors duration-200 lg:hidden ${
          desplazado ? 'cristal border-b border-separador' : 'bg-fondo/80'
        }`}
      >
        <div className="flex h-12 items-center gap-3 px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-abarrotes to-descartables text-white shadow-sm">
            <IconoInventario className="h-4 w-4" />
          </div>
          <p
            className={`flex-1 text-[15px] font-semibold tracking-tight transition-opacity duration-200 ${
              desplazado ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden={!desplazado}
          >
            {actual.etiqueta}
          </p>
          <button
            type="button"
            onClick={() => onCambiar('cuenta')}
            aria-label="Abrir cuenta"
            className="-mr-1 flex h-11 w-11 items-center justify-center rounded-full transition active:scale-95"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-relleno text-[13px] font-semibold text-texto-suave">
              {inicialDe(correo)}
            </span>
          </button>
        </div>
      </header>

      {/* Barra lateral escritorio */}
      <aside className="cristal fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-separador px-4 py-6 lg:flex">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-gradient-to-br from-abarrotes to-descartables text-white shadow-sm">
            <IconoInventario className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[17px] font-semibold tracking-tight">Inventario</p>
            <p className="truncate text-[12px] text-texto-suave">Abarrotes y descartables</p>
          </div>
        </div>

        <nav className="mt-8 space-y-1" aria-label="Secciones">
          {SECCIONES.map(({ clave, etiqueta, Icono }) => {
            const activo = vista === clave;
            return (
              <button
                key={clave}
                type="button"
                onClick={() => onCambiar(clave)}
                aria-current={activo ? 'page' : undefined}
                className={`flex min-h-12 w-full items-center gap-3 rounded-[12px] px-3 text-[14px] font-medium transition ${
                  activo
                    ? 'bg-relleno text-texto'
                    : 'text-texto-suave hover:bg-relleno/60 hover:text-texto'
                }`}
              >
                <Icono className={`h-[21px] w-[21px] ${activo ? 'text-acento' : ''}`} />
                {etiqueta}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <div className="rounded-[16px] bg-superficie-2 p-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-relleno text-[13px] font-semibold text-texto-suave">
                {inicialDe(correo)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold">Sesión iniciada</p>
                <p className="truncate text-[11px] text-texto-suave" title={correo}>
                  {correo}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSalir}
              disabled={saliendo}
              className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-peligro-suave text-[12px] font-semibold text-peligro transition active:scale-[0.99] disabled:opacity-50"
            >
              {saliendo ? <Spinner className="h-4 w-4" /> : <IconoSalir className="h-4 w-4" />}
              {saliendo ? 'Saliendo…' : 'Cerrar sesión'}
            </button>
          </div>
          <p className="px-2 text-[11px] leading-relaxed text-texto-tenue">
            Datos sincronizados con Supabase
          </p>
        </div>
      </aside>

      {/* Pestañas inferiores móvil */}
      <nav
        className="cristal pb-seguro fixed inset-x-0 bottom-0 z-40 border-t border-separador lg:hidden"
        aria-label="Navegación principal"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 px-2 pt-1.5">
          {SECCIONES.map(({ clave, etiqueta, Icono }) => {
            const activo = vista === clave;
            return (
              <button
                key={clave}
                type="button"
                onClick={() => onCambiar(clave)}
                aria-current={activo ? 'page' : undefined}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-[12px] text-[11px] font-semibold transition ${
                  activo ? 'text-acento' : 'text-texto-suave'
                }`}
              >
                <Icono className={`h-[23px] w-[23px] transition ${activo ? 'scale-105' : ''}`} />
                {etiqueta}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
