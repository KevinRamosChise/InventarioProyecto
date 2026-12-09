import CalculoCompra from './CalculoCompra.jsx';

function MensajeError({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[12px] font-medium text-peligro">{children}</p>;
}

function Etiqueta({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="etiqueta-campo">
      {children}
    </label>
  );
}

export default function CamposCompra({ valores, onCambio, errores = {}, idPrefijo = 'c' }) {
  function campo(nombre, extra = '') {
    return {
      id: `${idPrefijo}-${nombre}`,
      name: nombre,
      value: valores[nombre] ?? '',
      onChange: (e) => onCambio(nombre, e.target.value),
      className: `campo mt-1.5 ${extra} ${errores[nombre] ? 'campo-error' : ''}`,
    };
  }

  return (
    <div className="space-y-4">
      <div>
        <Etiqueta htmlFor={`${idPrefijo}-fecha`}>Fecha de compra</Etiqueta>
        <input type="date" {...campo('fecha')} />
        <MensajeError>{errores.fecha}</MensajeError>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Etiqueta htmlFor={`${idPrefijo}-unidades_por_pack`}>Unidades por pack</Etiqueta>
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
          <Etiqueta htmlFor={`${idPrefijo}-precio_pack`}>Precio del pack</Etiqueta>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[13px] font-medium text-texto-tenue">
              S/
            </span>
            <input
              {...campo('precio_pack', 'pl-10')}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              enterKeyHint="next"
            />
          </div>
          <MensajeError>{errores.precio_pack}</MensajeError>
        </div>
      </div>

      <div>
        <Etiqueta htmlFor={`${idPrefijo}-venta_unidad`}>Precio de venta por unidad</Etiqueta>
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[13px] font-medium text-texto-tenue">
            S/
          </span>
          <input
            {...campo('venta_unidad', 'pl-10')}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            enterKeyHint="done"
          />
        </div>
        <MensajeError>{errores.venta_unidad}</MensajeError>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-texto-tenue">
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
