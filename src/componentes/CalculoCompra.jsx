import { calcularCifras } from '../lib/calculos.js';
import { aNumero, formatoSoles } from '../lib/formato.js';
import { IconoAlerta } from './Iconos.jsx';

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
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Cálculo en vivo
      </p>

      {!cifras ? (
        <p className="text-sm text-slate-500">
          Completa unidades, precio del pack y precio de venta para ver el costo y la ganancia.
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white p-2 shadow-sm">
              <dt className="text-[10px] font-medium leading-tight text-slate-500">Costo/unidad</dt>
              <dd className="mt-0.5 text-sm font-bold text-slate-900">
                {formatoSoles(cifras.costoUnidad)}
              </dd>
            </div>
            <div className="rounded-xl bg-white p-2 shadow-sm">
              <dt className="text-[10px] font-medium leading-tight text-slate-500">
                Ganancia/unidad
              </dt>
              <dd
                className={`mt-0.5 text-sm font-bold ${
                  cifras.gananciaUnidad < 0 ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                {formatoSoles(cifras.gananciaUnidad)}
              </dd>
            </div>
            <div className="rounded-xl bg-white p-2 shadow-sm">
              <dt className="text-[10px] font-medium leading-tight text-slate-500">
                Ganancia/pack
              </dt>
              <dd
                className={`mt-0.5 text-sm font-bold ${
                  cifras.gananciaPack < 0 ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                {formatoSoles(cifras.gananciaPack)}
              </dd>
            </div>
          </dl>

          {perdida && (
            <p
              role="alert"
              className="mt-2 flex items-start gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
            >
              <IconoAlerta className="mt-0.5 h-4 w-4 shrink-0" />
              ¡Estás vendiendo a pérdida! La venta por unidad es menor que el costo.
            </p>
          )}
        </>
      )}
    </div>
  );
}
