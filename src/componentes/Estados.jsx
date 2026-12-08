import { IconoAlerta, IconoBolsa, IconoCerrar } from './Iconos.jsx';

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
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-gradient-to-br from-abarrotes via-abarrotes to-descartables px-6 text-white">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
        <IconoBolsa className="h-8 w-8" />
      </div>
      <Spinner className="h-7 w-7" />
      <p className="text-sm text-white/80">Cargando inventario…</p>
    </div>
  );
}

export function PantallaConfiguracion() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 p-5">
      <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <IconoAlerta className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">Falta configurar Supabase</h1>
        <p className="mt-2 text-sm text-slate-600">
          Crea un archivo <code className="rounded bg-slate-100 px-1">.env.local</code> en la raíz
          del proyecto con estas variables y reinicia el servidor:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-slate-100">
{`VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-publica`}
        </pre>
        <p className="mt-3 text-xs text-slate-500">
          Usa solo la clave pública <strong>anon</strong>. Nunca la clave{' '}
          <strong>service_role</strong>. Puedes guiarte con <code>.env.example</code> y el README.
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
      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
    >
      <IconoAlerta className="mt-0.5 h-5 w-5 shrink-0" />
      <p className="flex-1 leading-snug">{mensaje}</p>
      {accion}
      {onCerrar && (
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar aviso"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-red-700 hover:bg-red-100"
        >
          <IconoCerrar className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function ListaVacia({ titulo, texto, accion }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <IconoBolsa className="h-7 w-7" />
      </div>
      <h2 className="font-semibold text-slate-800">{titulo}</h2>
      <p className="mx-auto mt-1 max-w-xs text-sm text-slate-500">{texto}</p>
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  );
}

export function EsqueletoLista() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4">
          <div className="h-4 w-2/3 rounded bg-slate-200" />
          <div className="mt-2 h-3 w-1/3 rounded bg-slate-100" />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="h-8 rounded bg-slate-100" />
            <div className="h-8 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
