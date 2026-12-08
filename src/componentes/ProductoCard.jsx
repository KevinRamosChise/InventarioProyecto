import { analizarHistorial } from '../lib/calculos.js';
import { formatoFecha, formatoSoles } from '../lib/formato.js';
import { TEMAS } from '../lib/temas.js';
import EtiquetaVariacion from './EtiquetaVariacion.jsx';
import { IconoChevron, IconoEditar, IconoEliminar, IconoMas } from './Iconos.jsx';

function colorGanancia(valor) {
  if (valor < 0) return 'text-red-600';
  if (valor > 0) return 'text-emerald-700';
  return 'text-slate-500';
}

function HistorialItem({ compra, tema, onEditar, onEliminar }) {
  const perdida = compra.gananciaUnidad < 0;

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-800">{formatoFecha(compra.fecha)}</p>
        <EtiquetaVariacion variacion={compra.variacion} />
      </div>

      <p className="mt-1 text-xs leading-relaxed text-slate-500">
        Pack de {compra.unidades_por_pack} unid. a {formatoSoles(compra.precio_pack)} · Venta{' '}
        {formatoSoles(compra.venta_unidad)} por unidad
      </p>

      <dl className="mt-2 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2 text-center">
        <div>
          <dt className="text-[10px] leading-tight text-slate-500">Costo/u</dt>
          <dd className="text-xs font-bold text-slate-800">{formatoSoles(compra.costoUnidad)}</dd>
        </div>
        <div>
          <dt className="text-[10px] leading-tight text-slate-500">Gan./u</dt>
          <dd className={`text-xs font-bold ${colorGanancia(compra.gananciaUnidad)}`}>
            {formatoSoles(compra.gananciaUnidad)}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] leading-tight text-slate-500">Gan./pack</dt>
          <dd className={`text-xs font-bold ${colorGanancia(compra.gananciaPack)}`}>
            {formatoSoles(compra.gananciaPack)}
          </dd>
        </div>
      </dl>

      {perdida && (
        <p className="mt-2 text-[11px] font-semibold text-red-600">
          Venta a pérdida en esta compra.
        </p>
      )}

      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => onEditar(compra)}
          className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 active:bg-slate-50"
        >
          <IconoEditar className="h-4 w-4" />
          Editar
        </button>
        <button
          type="button"
          onClick={() => onEliminar(compra)}
          className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700 active:bg-red-100"
        >
          <IconoEliminar className="h-4 w-4" />
          Eliminar
        </button>
      </div>
    </li>
  );
}

export default function ProductoCard({
  producto,
  expandido,
  onToggle,
  onAgregarCompra,
  onEditarCompra,
  onEliminarCompra,
  onEliminarProducto,
}) {
  const tema = TEMAS[producto.inventario] ?? TEMAS.abarrotes;
  const historial = analizarHistorial(producto.compras);
  const ultima = historial[0] ?? null;

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-slate-200 border-l-4 bg-white shadow-sm transition ${
        expandido ? tema.bordeSuave : ''
      } ${tema.bordeIzquierdo}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expandido}
        className="block w-full p-4 text-left active:bg-slate-50"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-bold text-slate-900">{producto.nombre}</h2>
            {producto.detalle && (
              <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{producto.detalle}</p>
            )}
          </div>
          <span
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${tema.iconoSuave}`}
          >
            <IconoChevron
              className={`h-4 w-4 transition-transform ${expandido ? 'rotate-180' : ''}`}
            />
          </span>
        </div>

        {ultima ? (
          <>
            <dl className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-50 px-2 py-2 text-center">
                <dt className="text-[10px] leading-tight text-slate-500">Costo/u</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatoSoles(ultima.costoUnidad)}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 px-2 py-2 text-center">
                <dt className="text-[10px] leading-tight text-slate-500">Venta/u</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatoSoles(ultima.venta_unidad)}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 px-2 py-2 text-center">
                <dt className="text-[10px] leading-tight text-slate-500">Gan./u</dt>
                <dd className={`mt-0.5 text-sm font-bold ${colorGanancia(ultima.gananciaUnidad)}`}>
                  {formatoSoles(ultima.gananciaUnidad)}
                </dd>
              </div>
            </dl>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-slate-500">
                {formatoFecha(ultima.fecha)} · Pack {ultima.unidades_por_pack} unid. ·{' '}
                {formatoSoles(ultima.precio_pack)}
              </p>
              <EtiquetaVariacion variacion={ultima.variacion} />
            </div>

            {ultima.gananciaUnidad < 0 && (
              <p className="mt-2 text-[11px] font-semibold text-red-600">
                ⚠ Estás vendiendo a pérdida.
              </p>
            )}
          </>
        ) : (
          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Sin compras registradas.
          </p>
        )}
      </button>

      {expandido && (
        <div className="border-t border-slate-100 bg-slate-50/60 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Historial ({historial.length})
            </h3>
            <button
              type="button"
              onClick={() => onAgregarCompra(producto)}
              className={`flex min-h-12 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-white shadow-sm ${tema.fondo}`}
            >
              <IconoMas className="h-4 w-4" />
              Agregar compra
            </button>
          </div>

          {historial.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-sm text-slate-500">
              Este producto todavía no tiene compras.
            </p>
          ) : (
            <ul className="space-y-2">
              {historial.map((compra) => (
                <HistorialItem
                  key={compra.id}
                  compra={compra}
                  tema={tema}
                  onEditar={onEditarCompra}
                  onEliminar={onEliminarCompra}
                />
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => onEliminarProducto(producto)}
            className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-xs font-semibold text-red-600 active:bg-red-50"
          >
            <IconoEliminar className="h-4 w-4" />
            Eliminar producto
          </button>
        </div>
      )}
    </article>
  );
}
