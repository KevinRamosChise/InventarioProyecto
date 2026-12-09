import { useEffect, useId } from 'react';
import { IconoCerrar } from './Iconos.jsx';

export default function Modal({ titulo, subtitulo, onCerrar, children, etiqueta }) {
  const idTitulo = useId();

  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function alPresionar(e) {
      if (e.key === 'Escape') onCerrar();
    }
    document.addEventListener('keydown', alPresionar);

    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener('keydown', alPresionar);
    };
  }, [onCerrar]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[3px]"
        onClick={onCerrar}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        className="animar-hoja relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-superficie shadow-[var(--shadow-elevada)] ring-1 ring-separador sm:max-w-lg sm:rounded-[28px]"
      >
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-1.5 w-9 rounded-full bg-texto-tenue/40" aria-hidden="true" />
        </div>

        <div className="flex shrink-0 items-start gap-3 px-5 pb-3 pt-3">
          <div className="min-w-0 flex-1">
            {etiqueta && (
              <p className="text-[11.5px] font-medium text-texto-tenue">{etiqueta}</p>
            )}
            <h2 id={idTitulo} className="truncate text-[20px] font-semibold tracking-tight">
              {titulo}
            </h2>
            {subtitulo && <p className="mt-0.5 truncate text-[13px] text-texto-suave">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-relleno text-texto-suave transition active:scale-95"
          >
            <IconoCerrar className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1">
          {children}
        </div>
      </div>
    </div>
  );
}
