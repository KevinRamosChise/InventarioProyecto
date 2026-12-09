import { calcularCifras } from '../lib/calculos.js';
import { aNumero, formatoSoles } from '../lib/formato.js';
import { IconoAlerta } from './Iconos.jsx';

function Metrica({ etiqueta, valor, color = 'text-texto' }) {
  return (
    <div className="min-w-0 text-center">
      <dt className="text-[10.5px] font-medium leading-tight text-texto-suave">{etiqueta}</dt>
      <dd className={`tnum mt-1 truncate text-[14px] font-semibold ${color}`}>{valor}</dd>
    </div>
  );
}

export default function CalculoCompra({ unidadesPorPack, precioPack, ventaUnidad }) {
  const unidades = aNumero(unidadesPorPack);
  const precio = aNumero(precioPack);
  const venta = aNumero(ventaUnidad);

  const completo = unidades > 0 && precio > 0 && venta > 0;
  const cifras = completo
    ? calcularCifras({ precioPack: precio, unidadesPorPack: unidades, ventaUnidad: venta })
    : null;
  const perdida = Boolean(cifras && cifras.gananciaUnidad < 0);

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
          Completa unidades, precio del pack y precio de venta para ver el costo y la ganancia.
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-3 divide-x divide-separador">
            <Metrica etiqueta="Costo / unidad" valor={formatoSoles(cifras.costoUnidad)} />
            <Metrica
              etiqueta="Ganancia / unidad"
              valor={formatoSoles(cifras.gananciaUnidad)}
              color={cifras.gananciaUnidad < 0 ? 'text-peligro' : 'text-exito'}
            />
            <Metrica
              etiqueta="Ganancia / pack"
              valor={formatoSoles(cifras.gananciaPack)}
              color={cifras.gananciaPack < 0 ? 'text-peligro' : 'text-exito'}
            />
          </dl>

          {perdida && (
            <p
              role="alert"
              className="mt-3 flex items-start gap-1.5 rounded-[12px] bg-peligro-suave px-3 py-2 text-[11.5px] font-semibold text-peligro"
            >
              <IconoAlerta className="mt-0.5 h-4 w-4 shrink-0" />
              Estás vendiendo a pérdida. La venta por unidad es menor que el costo.
            </p>
          )}
        </>
      )}
    </div>
  );
}
