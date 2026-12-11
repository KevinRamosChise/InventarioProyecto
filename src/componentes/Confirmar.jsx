import { Spinner } from './Estados.jsx';
import { IconoEliminar } from './Iconos.jsx';
import Modal, { BotonCancelarModal } from './Modal.jsx';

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
    <Modal titulo={titulo} onCerrar={onCerrar} cerrable={!cargando}>
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-peligro-suave text-peligro">
            <IconoEliminar className="h-5 w-5" />
          </div>
          <div className="text-[15px] leading-relaxed text-texto-suave">
            <p>{mensaje}</p>
            {detalle && <p className="mt-2 font-medium text-texto">{detalle}</p>}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-[14px] bg-peligro-suave p-3 text-[13px] text-peligro">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <BotonCancelarModal
            onCerrar={onCerrar}
            disabled={cargando}
            className="min-h-[50px] rounded-[14px] bg-superficie-2 px-4 text-[14px] font-semibold text-texto transition-[transform,opacity] duration-150 active:scale-[0.99] disabled:opacity-50"
          />
          <button
            type="button"
            onClick={onConfirmar}
            disabled={cargando}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-[14px] bg-peligro px-4 text-[14px] font-semibold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-60"
          >
            {cargando ? <Spinner className="h-4 w-4" /> : null}
            {cargando ? 'Eliminando…' : textoConfirmar}
          </button>
        </div>
      </div>
    </Modal>
  );
}
