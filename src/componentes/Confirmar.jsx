import { Spinner } from './Estados.jsx';
import { IconoEliminar } from './Iconos.jsx';
import Modal from './Modal.jsx';

export default function Confirmar({
  titulo,
  mensaje,
  detalle,
  textoConfirmar = 'Eliminar',
  onConfirmar,
  onCerrar,
  cargando = false,
  error = '',
}) {
  return (
    <Modal titulo={titulo} onCerrar={cargando ? () => {} : onCerrar}>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <IconoEliminar className="h-5 w-5" />
          </div>
          <div className="text-sm text-slate-600">
            <p className="leading-relaxed">{mensaje}</p>
            {detalle && <p className="mt-2 font-medium text-slate-800">{detalle}</p>}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCerrar}
            disabled={cargando}
            className="min-h-12 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={cargando}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow disabled:opacity-60"
          >
            {cargando ? <Spinner className="h-4 w-4" /> : null}
            {cargando ? 'Eliminando…' : textoConfirmar}
          </button>
        </div>
      </div>
    </Modal>
  );
}
