import { redondear2 } from '../lib/calculos.js';
import { aNumero, formatoSoles } from '../lib/formato.js';
import CalculoCompra from './CalculoCompra.jsx';

/**
 * Calcula precios de venta sugeridos para el pack a partir de unidades por pack
 * y precio de venta por unidad. Si hay costo de pack, incluye la ganancia estimada.
 */
export function calcularPreciosSugeridos({ unidadesPorPack, ventaUnidad, precioPack }) {
  const unidades = aNumero(unidadesPorPack);
  const ventaU = aNumero(ventaUnidad);
  if (!Number.isFinite(unidades) || unidades <= 0) return [];
  if (!Number.isFinite(ventaU) || ventaU <= 0) return [];

  const costoPack = aNumero(precioPack);
  const tieneCosto = Number.isFinite(costoPack) && costoPack > 0;
  const equivalente = redondear2(unidades * ventaU);

  const candidatos =
    unidades > 1
      ? [
          { clave: 'igual', etiqueta: 'Equivalente', precio: equivalente },
          { clave: 'desc-5', etiqueta: '-5% pack', precio: redondear2(equivalente * 0.95) },
          { clave: 'desc-10', etiqueta: '-10% pack', precio: redondear2(equivalente * 0.9) },
        ]
      : [{ clave: 'igual', etiqueta: 'Equivalente', precio: equivalente }];

  const vistos = new Set();
  return candidatos
    .filter((item) => {
      if (item.precio <= 0 || vistos.has(item.precio)) return false;
      vistos.add(item.precio);
      return true;
    })
    .map((item) => ({
      ...item,
      ganancia: tieneCosto ? redondear2(item.precio - costoPack) : null,
    }));
}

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
  const sugeridos = calcularPreciosSugeridos({
    unidadesPorPack: valores.unidades_por_pack,
    ventaUnidad: valores.venta_unidad,
    precioPack: valores.precio_pack,
  });
  const ventaPackActual = aNumero(valores.venta_pack);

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

      <div>
        <Etiqueta htmlFor={`${idPrefijo}-fecha_vencimiento`}>
          Vencimiento <span className="font-normal text-texto-tenue">(opcional)</span>
        </Etiqueta>
        <input type="date" {...campo('fecha_vencimiento')} />
        <MensajeError>{errores.fecha_vencimiento}</MensajeError>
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
        <p className="mt-1 text-[12px] leading-relaxed text-texto-tenue">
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
                placeholder="0.00"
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

        {sugeridos.length > 0 && (
          <div className="mt-3 rounded-[14px] bg-superficie-2 p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-1">
              <p className="text-[12px] font-semibold text-texto-suave">
                Precio sugerido por pack
              </p>
              <span className="text-[11px] text-texto-tenue">
                Toca para aplicar en Por pack
              </span>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-2">
              {sugeridos.map((opcion) => {
                const seleccionado =
                  Number.isFinite(ventaPackActual) &&
                  Math.abs(ventaPackActual - opcion.precio) < 0.005;
                return (
                  <button
                    key={opcion.clave}
                    type="button"
                    aria-pressed={seleccionado}
                    onClick={() => onCambio('venta_pack', opcion.precio.toFixed(2))}
                    className={`flex min-h-11 flex-col items-start justify-center rounded-[11px] px-2.5 py-1.5 text-left transition active:scale-[0.98] ${
                      seleccionado
                        ? 'bg-superficie ring-2 ring-acento shadow-sm'
                        : 'bg-relleno ring-1 ring-transparent'
                    }`}
                  >
                    <span className="text-[11px] font-medium text-texto-suave">
                      {opcion.etiqueta}
                    </span>
                    <span className="tnum mt-0.5 text-[13px] font-semibold text-texto">
                      {formatoSoles(opcion.precio)}
                    </span>
                    {opcion.ganancia !== null && (
                      <span
                        className={`tnum text-[11px] font-semibold ${
                          opcion.ganancia > 0
                            ? 'text-exito'
                            : opcion.ganancia < 0
                              ? 'text-peligro'
                              : 'text-texto-suave'
                        }`}
                      >
                        {opcion.ganancia > 0
                          ? `+${formatoSoles(opcion.ganancia)}`
                          : opcion.ganancia < 0
                            ? `−${formatoSoles(Math.abs(opcion.ganancia))}`
                            : formatoSoles(0)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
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
