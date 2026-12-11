import { Spinner } from './Estados.jsx';
import {
  IconoCandado,
  IconoDescargar,
  IconoLuna,
  IconoSalir,
  IconoSistema,
  IconoSol,
} from './Iconos.jsx';

const APARIENCIAS = [
  { valor: 'auto', etiqueta: 'Sistema', Icono: IconoSistema },
  { valor: 'claro', etiqueta: 'Claro', Icono: IconoSol },
  { valor: 'oscuro', etiqueta: 'Oscuro', Icono: IconoLuna },
];

function inicialDe(correo) {
  return (correo ?? '?').trim().charAt(0).toUpperCase() || '?';
}

export default function Cuenta({
  sesion,
  onSalir,
  saliendo,
  modoTema,
  onCambiarTema,
  puedeInstalar,
  instalar,
}) {
  const correo = sesion?.user?.email ?? '';

  return (
    <div className="animar-vista space-y-5">
      <header className="pt-1">
        <p className="text-[13px] font-medium text-texto-suave">Preferencias</p>
        <h1 className="text-[34px] font-bold leading-tight tracking-[-0.03em]">Cuenta</h1>
      </header>

      <section className="flex items-center gap-3.5 rounded-[20px] bg-superficie p-4 ring-1 ring-separador shadow-[var(--shadow-tarjeta)]">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-abarrotes to-descartables text-[20px] font-semibold text-white">
          {inicialDe(correo)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">{correo || 'Sesión activa'}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-texto-suave">
            <span className="h-1.5 w-1.5 rounded-full bg-exito" />
            Sesión iniciada con Supabase
          </p>
        </div>
      </section>

      <section className="tarjeta overflow-hidden">
        <div className="border-b border-separador px-4 py-3">
          <h2 className="text-[13px] font-semibold">Apariencia</h2>
          <p className="mt-0.5 text-[11px] text-texto-tenue">
            Elige cómo se ve la aplicación
          </p>
        </div>
        <div className="p-3">
          <div className="grid grid-cols-3 gap-1 rounded-[14px] bg-relleno p-1" role="group" aria-label="Apariencia">
            {APARIENCIAS.map(({ valor, etiqueta, Icono }) => {
              const activo = modoTema === valor;
              return (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => onCambiarTema(valor)}
                  className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-[10px] text-[11px] font-semibold transition ${
                    activo
                      ? 'bg-superficie text-texto shadow-sm'
                      : 'text-texto-suave active:scale-[0.98]'
                  }`}
                >
                  <Icono className={`h-[19px] w-[19px] ${activo ? 'text-acento' : ''}`} />
                  {etiqueta}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="tarjeta overflow-hidden">
        <div className="border-b border-separador px-4 py-3">
          <h2 className="text-[13px] font-semibold">Aplicación</h2>
        </div>
        <div>
          {puedeInstalar ? (
            <button type="button" onClick={instalar} className="fila-ajuste">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-abarrotes-suave text-abarrotes-texto">
                <IconoDescargar className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">Instalar en el dispositivo</span>
                <span className="block text-[12px] text-texto-tenue">
                  Úsala como app desde tu pantalla de inicio
                </span>
              </span>
            </button>
          ) : (
            <div className="flex min-h-14 items-center gap-3 px-4 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-relleno text-texto-suave">
                <IconoDescargar className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">Instalación</span>
                <span className="block text-[12px] text-texto-tenue">
                  Disponible desde tu navegador compatible
                </span>
              </span>
            </div>
          )}

          <div className="ml-16 border-t border-separador" aria-hidden="true" />

          <div className="flex min-h-14 items-center gap-3 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-exito-suave text-exito">
              <IconoCandado className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium">Datos protegidos</span>
              <span className="block text-[12px] text-texto-tenue">
                Guardados en Supabase con acceso privado
              </span>
            </span>
          </div>

          <div className="ml-16 border-t border-separador" aria-hidden="true" />

          <div className="flex min-h-14 items-center gap-3 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-relleno text-[13px] font-semibold text-texto-suave">
              S/
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium">Moneda</span>
              <span className="block text-[12px] text-texto-tenue">Soles peruanos</span>
            </span>
          </div>
        </div>
      </section>

      <button
        type="button"
        onClick={onSalir}
        disabled={saliendo}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[15px] bg-peligro-suave text-[14px] font-semibold text-peligro transition active:scale-[0.99] disabled:opacity-60"
      >
        {saliendo ? <Spinner className="h-4 w-4" /> : <IconoSalir className="h-4 w-4" />}
        {saliendo ? 'Cerrando sesión…' : 'Cerrar sesión'}
      </button>

      <p className="pb-2 text-center text-[11px] leading-relaxed text-texto-tenue">
        Inventario 1.0 · Abarrotes y descartables · Soles (S/)
      </p>
    </div>
  );
}
