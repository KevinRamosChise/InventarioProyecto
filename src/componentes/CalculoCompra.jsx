import { calcularCifras } from '../lib/calculos.js';
import { aNumero, formatoSoles, formatoSolesOpcional } from '../lib/formato.js';
import { IconoAlerta } from './Iconos.jsx';

function Metrica({ etiqueta, valor, color = 'text-texto' }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-medium leading-tight text-texto-suave">{etiqueta}</dt>
      <dd className={`tnum mt-1 truncate text-[13px] font-semibold ${color}`}>{valor}</dd>
    </div>
  );
}

function MetricaDestacada({ etiqueta, valor, color = 'text-texto' }) {
  return (
    <div
      className={`min-w-0 rounded-[12px] bg-superficie p-2.5 ring-1 ring-separador ${
        color === 'text-peligro' ? 'bg-peligro/5' : color === 'text-exito' ? 'bg-exito/5' : ''
      }`}
    >
      <dt className="text-[10px] font-medium leading-tight text-texto-suave">{etiqueta}</dt>
      <dd className={`tnum mt-1 text-[14px] font-semibold ${color}`}>{valor}</dd>
    </div>
  );
}

export default function CalculoCompra({ unidadesPorPack, precioPack, ventaUnidad, ventaPack }) {
  const unidades = aNumero(unidadesPorPack);
  const precio = aNumero(precioPack);
  const ventaU = aNumero(ventaUnidad);
  const ventaP = aNumero(ventaPack);

  const hayVenta = ventaU > 0 || ventaP > 0;
  const completo = unidades > 0 && precio > 0 && hayVenta;
  const cifras = completo
    ? calcularCifras({
        precioPack: precio,
        unidadesPorPack: unidades,
        ventaUnidad: ventaU > 0 ? ventaU : null,
        ventaPack: ventaP > 0 ? ventaP : null,
      })
    : null;

  const tienePerdida = Boolean(
    cifras &&
      ((cifras.gananciaUnidad !== null && cifras.gananciaUnidad < 0) ||
        (cifras.gananciaPack !== null && cifras.gananciaPack < 0)),
  );
  const tieneGanancia = Boolean(
    cifras &&
      ((cifras.gananciaUnidad !== null && cifras.gananciaUnidad > 0) ||
        (cifras.gananciaPack !== null && cifras.gananciaPack > 0)),
  );

  let estado = 'sin-definir';
  let textoEstado = 'Sin definir';
  if (!completo) {
    estado = 'sin-definir';
    textoEstado = 'Sin definir';
  } else if (tienePerdida) {
    estado = 'no-rentable';
    textoEstado = 'No rentable';
  } else if (tieneGanancia) {
    estado = 'rentable';
    textoEstado = 'Rentable';
  } else {
    estado = 'igual';
    textoEstado = 'Sin ganancia';
  }

  const estilosEstado = {
    rentable: 'bg-exito-suave text-exito',
    'no-rentable': 'bg-peligro-suave text-peligro',
    igual: 'bg-relleno text-texto-suave',
    'sin-definir': 'bg-relleno text-texto-suave',
  };

  return (
    <div className="rounded-[18px] bg-superficie-2 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[12px] font-semibold text-texto-suave">Resumen de rentabilidad</p>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
            estilosEstado[estado]
          }`}
        >
          {textoEstado}
        </span>
      </div>

      {!completo ? (
        <p className="text-[12.5px] leading-relaxed text-texto-suave">
          Completa unidades por pack, precio de compra y al menos un precio de venta para ver el
          costo y la rentabilidad.
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-3">
            <Metrica etiqueta="Costo / unidad" valor={formatoSoles(cifras.costoUnidad)} />
            <Metrica
              etiqueta="Venta / unidad"
              valor={formatoSolesOpcional(cifras.ventaUnidad)}
            />
            <Metrica etiqueta="Costo / pack" valor={formatoSoles(cifras.costoUnidad * unidades)} />
            <Metrica
              etiqueta="Venta / pack"
              valor={formatoSolesOpcional(cifras.ventaPack)}
            />
          </dl>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <MetricaDestacada
              etiqueta="Ganancia / unidad"
              valor={formatoSolesOpcional(cifras.gananciaUnidad)}
              color={
                cifras.gananciaUnidad !== null && cifras.gananciaUnidad < 0
                  ? 'text-peligro'
                  : cifras.gananciaUnidad !== null && cifras.gananciaUnidad > 0
                    ? 'text-exito'
                    : 'text-texto'
              }
            />
            <MetricaDestacada
              etiqueta="Ganancia / pack"
              valor={formatoSolesOpcional(cifras.gananciaPack)}
              color={
                cifras.gananciaPack !== null && cifras.gananciaPack < 0
                  ? 'text-peligro'
                  : cifras.gananciaPack !== null && cifras.gananciaPack > 0
                    ? 'text-exito'
                    : 'text-texto'
              }
            />
          </div>

          {cifras.ventaUnidad !== null && !cifras.ventaUnidadDefinida && (
            <p className="mt-3 text-[11px] leading-relaxed text-texto-tenue">
              El precio por unidad se calcula a partir del precio del pack.
            </p>
          )}

          {cifras.ventaPack !== null && !cifras.ventaPackDefinida && (
            <p className="mt-3 text-[11px] leading-relaxed text-texto-tenue">
              El precio del pack se calcula a partir del precio por unidad.
            </p>
          )}

          {tienePerdida && (
            <p
              role="alert"
              className="mt-3 flex items-start gap-1.5 rounded-[12px] bg-peligro-suave px-3 py-2 text-[11.5px] font-semibold text-peligro"
            >
              <IconoAlerta className="mt-0.5 h-4 w-4 shrink-0" />
              Estás vendiendo a pérdida: el precio de venta no cubre el costo.
            </p>
          )}
        </>
      )}
    </div>
  );
}
