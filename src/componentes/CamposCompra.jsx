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

      <div className="relative">
        <label htmlFor={`${idPrefijo}-fecha_vencimiento`} className="etiqueta-campo">
          Vencimiento <span className="font-normal text-texto-tenue">(opcional)</span>
        </label>
        <span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[13px] font-medium text-texto-tenue">
          📅
        </span>
        <input
          {...campo('fecha_vencimiento')}
          type="date"
          className="pl-10"
        />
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
        <p className="etiqueta-campo">Precio de venta</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-texto-tenue">
          Completa el precio por unidad, el del pack completo, o ambos. Si aún no lo defines, déjalo
          vacío.
        </p>

        <div className="mt-2 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefijo}-venta_unidad`} className="etiqueta-campo">
              Por unidad
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[13px] font-medium text-texto-tenue">
                S/
              </span>
              <input
                {...campo('venta_unidad', 'pl-10')}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Por discutirse"
                enterKeyHint="next"
              />
            </div>
            <MensajeError>{errores.venta_unidad}</MensajeError>
          </div>

          <div>
            <label htmlFor={`${idPrefijo}-venta_pack`} className="etiqueta-campo">
              Por pack
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[13px] font-medium text-texto-tenue">
                S/
              </span>
              <input
                {...campo('venta_pack', 'pl-10')}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                enterKeyHint="done"
              />
            </div>
            <MensajeError>{errores.venta_pack}</MensajeError>
          </div>
        </div>
        <MensajeError>{errores.venta}</MensajeError>
      </div>

      <CalculoCompra
        unidadesPorPack={valores.unidades_por_pack}
        precioPack={valores.precio_pack}
        ventaUnidad={valores.venta_unidad}
        ventaPack={valores.venta_pack}
      />
    </div>
  );
}
