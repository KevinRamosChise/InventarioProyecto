import { IconoAlerta, IconoBolsa, IconoCerrar, IconoInventario } from './Iconos.jsx';

export function Spinner({ className = 'h-5 w-5' }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      role="status"
      aria-label="Cargando"
    />
  );
}

export function PantallaCargaInicial() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-fondo px-6">
      <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[22px] bg-gradient-to-br from-abarrotes to-descartables text-white shadow-[0_20px_45px_-18px_rgba(20,83,45,0.6)]">
        <IconoInventario className="h-9 w-9" />
      </div>
      <div className="flex items-center gap-2 text-texto-suave">
        <Spinner className="h-4 w-4 text-acento" />
        <p className="text-[14px]">Cargando inventario…</p>
      </div>
    </div>
  );
}

export function PantallaConfiguracion() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-fondo p-5">
      <div className="w-full max-w-md rounded-[24px] bg-superficie p-6 shadow-[var(--shadow-elevada)] ring-1 ring-separador">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-aviso-suave text-aviso">
          <IconoAlerta className="h-6 w-6" />
        </div>
        <h1 className="text-[20px] font-semibold tracking-tight">Falta configurar Supabase</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-texto-suave">
          Crea un archivo <code className="rounded bg-relleno px-1.5 py-0.5 text-[12px]">.env.local</code>{' '}
          en la raíz del proyecto con estas variables y reinicia el servidor:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-[14px] bg-superficie-2 p-4 text-[11px] leading-relaxed text-texto">
{`VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-publica`}
        </pre>
        <p className="mt-3 text-[12px] leading-relaxed text-texto-tenue">
          Usa solo la clave pública <strong className="font-semibold text-texto-suave">anon</strong>.
          Nunca la clave <strong className="font-semibold text-texto-suave">service_role</strong>.
          Puedes guiarte con <code>.env.example</code> y el README.
        </p>
      </div>
    </div>
  );
}

export function BannerError({ mensaje, onCerrar, accion }) {
  if (!mensaje) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[16px] bg-peligro-suave p-3.5 text-[13px] text-peligro"
    >
      <IconoAlerta className="mt-0.5 h-5 w-5 shrink-0" />
      <p className="flex-1 leading-snug">{mensaje}</p>
      {accion}
      {onCerrar && (
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar aviso"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-peligro/10 transition active:scale-95"
        >
          <IconoCerrar className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function ListaVacia({ titulo, texto, accion, icono: Icono = IconoBolsa }) {
  return (
    <div className="animar-entrada rounded-[22px] bg-superficie px-6 py-12 text-center ring-1 ring-separador">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[18px] bg-relleno text-texto-tenue">
        <Icono className="h-7 w-7" />
      </div>
      <h2 className="text-[16px] font-semibold tracking-tight">{titulo}</h2>
      <p className="mx-auto mt-1.5 max-w-xs text-[13px] leading-relaxed text-texto-suave">{texto}</p>
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}

export function EsqueletoLista() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="tarjeta animar-pulso p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-[12px] bg-relleno" />
            <div className="flex-1">
              <div className="h-3.5 w-2/3 rounded-full bg-relleno" />
              <div className="mt-2 h-2.5 w-1/3 rounded-full bg-relleno" />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="h-9 rounded-[10px] bg-relleno" />
            <div className="h-9 rounded-[10px] bg-relleno" />
            <div className="h-9 rounded-[10px] bg-relleno" />
          </div>
        </div>
      ))}
    </div>
  );
}
