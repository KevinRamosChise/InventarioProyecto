import { calcularCifras } from '../lib/calculos.js';
import { aNumero } from '../lib/formato.js';
import CuadriculaRentabilidad from './CuadriculaRentabilidad.jsx';
import { IconoAlerta } from './Iconos.jsx';

export default function CalculoCompra({ unidadesPorPack, precioPack, ventaUnidad, ventaPack }) {
  const unidades = aNumero(unidadesPorPack);
  const precio = aNumero(precioPack);
  const ventaU = aNumero(ventaUnidad);
  const ventaP = aNumero(ventaPack);

  const hayVenta = ventaU > 0 || ventaP > 0;
  const tieneCosto = unidades > 0 && precio > 0;
  const completo = tieneCosto && hayVenta;
  const cifras = tieneCosto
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
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${estilosEstado[estado]}`}
        >
          {textoEstado}
        </span>
      </div>

      {!cifras ? (
        <p className="text-[13px] leading-relaxed text-texto-suave">
          {unidades > 0
            ? 'Ingresa el precio del pack para ver el costo por unidad.'
            : precio > 0
              ? 'Ingresa las unidades por pack para ver el costo por unidad.'
              : 'Completa las unidades por pack y el precio del pack para ver el costo por unidad.'}
        </p>
      ) : (
        <>
          <CuadriculaRentabilidad
            costoUnidad={cifras.costoUnidad}
            unidadesPorPack={unidades}
            ventaUnidad={cifras.ventaUnidad}
            ventaUnidadDefinida={cifras.ventaUnidadDefinida}
            ventaPack={cifras.ventaPack}
            ventaPackDefinida={cifras.ventaPackDefinida}
            gananciaUnidad={cifras.gananciaUnidad}
          />

          {!hayVenta && (
            <p className="mt-3 text-[11px] leading-relaxed text-texto-tenue">
              Agrega un precio de venta por unidad o por pack para ver la ganancia.
            </p>
          )}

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
              className="mt-3 flex items-start gap-1.5 rounded-[12px] bg-peligro-suave px-3 py-2 text-[12px] font-semibold text-peligro"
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
