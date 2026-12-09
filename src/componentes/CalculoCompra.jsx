import { calcularCifras } from '../lib/calculos.js';
import { aNumero, formatoSoles, formatoSolesOpcional } from '../lib/formato.js';
import { IconoAlerta } from './Iconos.jsx';

function Metrica({ etiqueta, valor, color = 'text-texto' }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10.5px] font-medium leading-tight text-texto-suave">{etiqueta}</dt>
      <dd className={`tnum mt-1 truncate text-[14px] font-semibold ${color}`}>{valor}</dd>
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
  const perdida = Boolean(
    cifras &&
      ((cifras.gananciaUnidad !== null && cifras.gananciaUnidad < 0) ||
        (cifras.gananciaPack !== null && cifras.gananciaPack < 0)),
  );

  return (
    <div className="rounded-[18px] bg-superficie-2 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[12px] font-semibold text-texto-suave">Cálculo en vivo</p>
        {cifras && (
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              perdida ? 'bg-peligro-suave text-peligro' : 'bg-exito-suave text-exito'
            }`}
          >
            {perdida ? 'A pérdida' : 'Rentable'}
          </span>
        )}
      </div>

      {!cifras ? (
        <p className="text-[12.5px] leading-relaxed text-texto-suave">
          Completa unidades, precio del pack y al menos un precio de venta para ver el costo y la
          ganancia.
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-3">
            <Metrica etiqueta="Costo / unidad" valor={formatoSoles(cifras.costoUnidad)} />
            <Metrica
              etiqueta="Venta / unidad"
              valor={formatoSolesOpcional(cifras.ventaUnidad)}
            />
            <Metrica
              etiqueta="Ganancia / unidad"
              valor={formatoSolesOpcional(cifras.gananciaUnidad)}
              color={
                cifras.gananciaUnidad !== null && cifras.gananciaUnidad < 0
                  ? 'text-peligro'
                  : 'text-exito'
              }
            />
            <Metrica
              etiqueta="Ganancia / pack"
              valor={formatoSolesOpcional(cifras.gananciaPack)}
              color={
                cifras.gananciaPack !== null && cifras.gananciaPack < 0
                  ? 'text-peligro'
                  : 'text-exito'
              }
            />
          </dl>

          {cifras.ventaUnidad !== null && !cifras.ventaUnidadDefinida && (
            <p className="mt-3 text-[11px] leading-relaxed text-texto-tenue">
              El precio por unidad se calcula a partir del precio del pack.
            </p>
          )}

          {perdida && (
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
