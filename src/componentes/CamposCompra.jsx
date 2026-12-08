import CalculoCompra from './CalculoCompra.jsx';

const baseInput =
  'mt-1 w-full min-h-12 rounded-xl border bg-white px-3 py-3 text-slate-900 shadow-sm outline-none transition focus:ring-2';
const normal = 'border-slate-300 focus:border-slate-400 focus:ring-slate-200';
const conError = 'border-red-400 focus:border-red-500 focus:ring-red-100';

function MensajeError({ children }) {
  if (!children) return null;
  return <p className="mt-1 text-xs font-medium text-red-600">{children}</p>;
}

export default function CamposCompra({ valores, onCambio, errores = {}, idPrefijo = 'c' }) {
  function campo(nombre) {
    return {
      id: `${idPrefijo}-${nombre}`,
      name: nombre,
      value: valores[nombre] ?? '',
      onChange: (e) => onCambio(nombre, e.target.value),
      className: `${baseInput} ${errores[nombre] ? conError : normal}`,
    };
  }

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor={`${idPrefijo}-fecha`} className="text-sm font-semibold text-slate-700">
          Fecha de compra
        </label>
        <input type="date" {...campo('fecha')} />
        <MensajeError>{errores.fecha}</MensajeError>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefijo}-unidades_por_pack`}
            className="text-sm font-semibold text-slate-700"
          >
            Unidades por pack
          </label>
          <input
            {...campo('unidades_por_pack')}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Ej. 18"
            enterKeyHint="next"
          />
          <MensajeError>{errores.unidades_por_pack}</MensajeError>
        </div>

        <div>
          <label
            htmlFor={`${idPrefijo}-precio_pack`}
            className="text-sm font-semibold text-slate-700"
          >
            Precio del pack
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
              S/
            </span>
            <input
              {...campo('precio_pack')}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              className={`${baseInput} pl-9 ${errores.precio_pack ? conError : normal}`}
              enterKeyHint="next"
            />
          </div>
          <MensajeError>{errores.precio_pack}</MensajeError>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefijo}-venta_unidad`}
          className="text-sm font-semibold text-slate-700"
        >
          Precio de venta por unidad
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
            S/
          </span>
          <input
            {...campo('venta_unidad')}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            className={`${baseInput} pl-9 ${errores.venta_unidad ? conError : normal}`}
            enterKeyHint="done"
          />
        </div>
        <MensajeError>{errores.venta_unidad}</MensajeError>
        <p className="mt-1 text-xs text-slate-500">
          La unidad es lo que vendes suelto: un paquete, una botella, etc.
        </p>
      </div>

      <CalculoCompra
        unidadesPorPack={valores.unidades_por_pack}
        precioPack={valores.precio_pack}
        ventaUnidad={valores.venta_unidad}
      />
    </div>
  );
}
