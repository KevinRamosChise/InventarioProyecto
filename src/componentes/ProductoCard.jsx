import { useState } from 'react';
import { analizarHistorial, redondear2 } from '../lib/calculos.js';
import { formatoFecha, formatoPorcentaje, formatoSoles } from '../lib/formato.js';
import { TEMAS } from '../lib/temas.js';
import CuadriculaRentabilidad from './CuadriculaRentabilidad.jsx';
import {
  IconoAlerta,
  IconoBolsa,
  IconoEditar,
  IconoEliminar,
  IconoMas,
  IconoOjo,
} from './Iconos.jsx';

const UMBRAL_PACK = 0.005;

const formatoNumero = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formatea un monto con 2 decimales sin prefijo "S/" (el encabezado indica la moneda). */
export function formatoMonto(valor) {
  if (valor === null || valor === undefined) return '—';
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return '—';
  const redondeado = redondear2(numero);
  return redondeado < 0
    ? `−${formatoNumero.format(Math.abs(redondeado))}`
    : formatoNumero.format(redondeado);
}

/** Formatea fecha SQL (YYYY-MM-DD) como "dd/mm". */
export function formatoFechaCorta(fechaISO) {
  if (!fechaISO) return '';
  const [, mes, dia] = String(fechaISO).slice(0, 10).split('-');
  if (!mes || !dia) return String(fechaISO);
  return `${dia}/${mes}`;
}

/**
 * Calcula la variación del costo del pack respecto a la compra anterior.
 * Devuelve estado, diferencia y etiqueta exacta para el badge y el historial.
 */
export function calcularVariacionPack(precioActual, precioAnterior) {
  if (precioAnterior === null || precioAnterior === undefined) {
    return { estado: 'primero', diferencia: 0, texto: 'Primer registro' };
  }

  const diferencia = Number(precioActual) - Number(precioAnterior);
  if (diferencia > UMBRAL_PACK) {
    return {
      estado: 'subio',
      diferencia,
      texto: `▲ +${formatoSoles(diferencia)}`,
    };
  }
  if (diferencia < -UMBRAL_PACK) {
    return {
      estado: 'bajo',
      diferencia,
      texto: `▼ −${formatoSoles(Math.abs(diferencia))}`,
    };
  }
  return { estado: 'igual', diferencia: 0, texto: '= sin cambio' };
}

/** Calcula el margen porcentual entero respecto al precio de venta. */
export function calcularMargen(ganancia, venta) {
  if (ganancia === null || ganancia === undefined) return null;
  if (venta === null || venta === undefined || venta <= 0) return null;
  return Math.round((ganancia / venta) * 100);
}

/** Construye las filas de la tabla de rentabilidad (Unidad, Pack y Pack x unid.). */
export function construirFilasRentabilidad(compra) {
  if (!compra) return [];

  const costoPack = Number(compra.precio_pack);
  const unidades = Number(compra.unidades_por_pack);
  const costoUnidad = compra.costoUnidad;

  const ventaUnidad = compra.ventaUnidadDefinida ? compra.ventaUnidad : null;
  const gananciaUnidad = compra.ventaUnidadDefinida ? compra.gananciaUnidad : null;

  const filas = [
    {
      clave: 'unidad',
      etiqueta: 'Unidad',
      costo: costoUnidad,
      venta: ventaUnidad,
      ganancia: gananciaUnidad,
      margen: calcularMargen(gananciaUnidad, ventaUnidad),
    },
  ];

  const ventaPack = compra.ventaPackDefinida ? compra.ventaPack : null;
  const gananciaPack = ventaPack !== null ? ventaPack - costoPack : null;
  filas.push({
    clave: 'pack',
    etiqueta: 'Pack',
    costo: costoPack,
    venta: ventaPack,
    ganancia: gananciaPack,
    margen: calcularMargen(gananciaPack, ventaPack),
  });

  const ventaPorUnidades = ventaUnidad !== null ? ventaUnidad * unidades : null;
  const gananciaPorUnidades = ventaPorUnidades !== null ? ventaPorUnidades - costoPack : null;
  filas.push({
    clave: 'pack-unidades',
    etiqueta: 'Pack x unid.',
    costo: costoPack,
    venta: ventaPorUnidades,
    ganancia: gananciaPorUnidades,
    margen: calcularMargen(gananciaPorUnidades, ventaPorUnidades),
  });

  return filas;
}

function colorGanancia(valor) {
  if (valor === null || valor === undefined) return 'text-texto-tenue';
  if (valor < -UMBRAL_PACK) return 'text-peligro';
  if (valor > UMBRAL_PACK) return 'text-exito';
  return 'text-texto-suave';
}

function estilosBadgeVariacion(estado) {
  if (estado === 'subio') return 'bg-peligro-suave text-peligro';
  if (estado === 'bajo') return 'bg-exito-suave text-exito';
  return 'bg-relleno text-texto-suave';
}

function colorTextoVariacion(estado) {
  if (estado === 'subio') return 'text-peligro';
  if (estado === 'bajo') return 'text-exito';
  return 'text-texto-suave';
}

/** Calcula los días restantes hasta la fecha de vencimiento. */
function diasHastaVencimiento(fechaVencimiento) {
  if (!fechaVencimiento) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const vencimiento = new Date(fechaVencimiento);
  vencimiento.setHours(0, 0, 0, 0);
  return Math.ceil((vencimiento - hoy) / (1000 * 60 * 60 * 24));
}

function AlertaVencimiento({ diasRestantes }) {
  const proximo = diasRestantes !== null && diasRestantes <= 10 && diasRestantes >= 0;
  if (!proximo) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-peligro-suave px-2 py-0.5 text-[11px] font-semibold text-peligro">
      <IconoAlerta className="h-3 w-3 shrink-0" />
      {diasRestantes === 0
        ? 'Vence hoy'
        : `Vence en ${diasRestantes} día${diasRestantes !== 1 ? 's' : ''}`}
    </span>
  );
}

function textoVariacionUnidad(variacion) {
  if (!variacion || variacion.estado === 'primero') return 'Primer registro';
  if (variacion.estado === 'igual') return 'Sin cambio';
  const prefijo = variacion.estado === 'subio' ? '▲ Subió' : '▼ Bajó';
  return `${prefijo} ${formatoSoles(Math.abs(variacion.diferencia))} (${formatoPorcentaje(
    variacion.porcentaje,
  )})`;
}

function estadoRentabilidadCompra(compra) {
  const hayVenta = compra.ventaUnidadDefinida || compra.ventaPackDefinida;
  if (!hayVenta) {
    return { texto: 'Sin definir', clase: 'bg-relleno text-texto-suave' };
  }
  const perdida =
    (compra.gananciaUnidad !== null && compra.gananciaUnidad < -UMBRAL_PACK) ||
    (compra.gananciaPack !== null && compra.gananciaPack < -UMBRAL_PACK);
  if (perdida) {
    return { texto: 'No rentable', clase: 'bg-peligro-suave text-peligro' };
  }
  const ganancia =
    (compra.gananciaUnidad !== null && compra.gananciaUnidad > UMBRAL_PACK) ||
    (compra.gananciaPack !== null && compra.gananciaPack > UMBRAL_PACK);
  if (ganancia) {
    return { texto: 'Rentable', clase: 'bg-exito-suave text-exito' };
  }
  return { texto: 'Sin ganancia', clase: 'bg-relleno text-texto-suave' };
}

function DetalleCompraHistorial({ compra, variacionPack }) {
  const estado = estadoRentabilidadCompra(compra);
  const diasVenc = diasHastaVencimiento(compra.fecha_vencimiento);
  const perdida =
    (compra.gananciaUnidad !== null && compra.gananciaUnidad < -UMBRAL_PACK) ||
    (compra.gananciaPack !== null && compra.gananciaPack < -UMBRAL_PACK);

  return (
    <div className="mb-2 rounded-[14px] bg-superficie-2 p-3 ring-1 ring-separador">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="text-[12px] font-semibold text-texto-suave">Rentabilidad de la compra</p>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${estado.clase}`}>
          {estado.texto}
        </span>
      </div>

      <CuadriculaRentabilidad
        costoUnidad={compra.costoUnidad}
        unidadesPorPack={compra.unidades_por_pack}
        ventaUnidad={compra.ventaUnidad}
        ventaUnidadDefinida={compra.ventaUnidadDefinida}
        ventaPack={compra.ventaPack}
        ventaPackDefinida={compra.ventaPackDefinida}
        gananciaUnidad={compra.gananciaUnidad}
      />

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-separador pt-2.5 text-[11px]">
        <div className="min-w-0">
          <dt className="font-medium text-texto-tenue">Unidades por pack</dt>
          <dd className="tnum mt-0.5 font-semibold text-texto">
            {compra.unidades_por_pack} unid.
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="font-medium text-texto-tenue">Precio del pack</dt>
          <dd className="tnum mt-0.5 font-semibold text-texto">
            {formatoSoles(compra.precio_pack)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="font-medium text-texto-tenue">Variación costo/u</dt>
          <dd className="tnum mt-0.5 font-medium text-texto-suave">
            {textoVariacionUnidad(compra.variacion)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="font-medium text-texto-tenue">Variación pack</dt>
          <dd className={`tnum mt-0.5 font-semibold ${colorTextoVariacion(variacionPack.estado)}`}>
            {variacionPack.texto}
          </dd>
        </div>
        <div className="col-span-2 min-w-0">
          <dt className="font-medium text-texto-tenue">Vencimiento</dt>
          <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 font-medium text-texto">
            <span>
              {compra.fecha_vencimiento ? formatoFecha(compra.fecha_vencimiento) : 'Sin fecha'}
            </span>
            {diasVenc !== null && diasVenc < 0 && (
              <span className="rounded-full bg-peligro-suave px-2 py-0.5 text-[11px] font-semibold text-peligro">
                Vencido
              </span>
            )}
            <AlertaVencimiento diasRestantes={diasVenc} />
          </dd>
        </div>
      </dl>

      {perdida && (
        <p className="mt-2.5 flex items-center gap-1.5 rounded-[10px] bg-peligro-suave px-2.5 py-1.5 text-[11px] font-semibold text-peligro">
          <IconoAlerta className="h-3.5 w-3.5 shrink-0" />
          Venta a pérdida en esta compra.
        </p>
      )}
    </div>
  );
}

export default function ProductoCard({
  producto,
  onAgregarCompra,
  onEditarCompra,
  onEliminarCompra,
  onEditarProducto,
  onEliminarProducto,
}) {
  const [verTodo, setVerTodo] = useState(false);
  const [compraDetalleId, setCompraDetalleId] = useState(null);

  const tema = TEMAS[producto.inventario] ?? TEMAS.abarrotes;
  const historial = analizarHistorial(producto.compras);
  const ultima = historial[0] ?? null;
  const anterior = historial[1] ?? null;

  const variacionActual = ultima
    ? calcularVariacionPack(ultima.precio_pack, anterior?.precio_pack ?? null)
    : null;

  const filasRentabilidad = construirFilasRentabilidad(ultima);
  const comprasVisibles = verTodo ? historial : historial.slice(0, 2);

  const nombreCategoria = producto.categoria?.nombre ?? 'Sin categoría';
  const proveedor = ultima?.proveedor ?? producto.proveedor ?? '—';

  const tienePerdida = Boolean(
    ultima &&
      ((ultima.gananciaUnidad !== null && ultima.gananciaUnidad < 0) ||
        (ultima.gananciaPack !== null && ultima.gananciaPack < 0)),
  );

  return (
    <article className="overflow-hidden rounded-[20px] bg-superficie shadow-[var(--shadow-tarjeta)] ring-1 ring-separador">
      {/* 1. Cabecera */}
      <header className="p-4">
        <div className="flex items-start gap-2.5">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] ${tema.fondoSuave} ${tema.texto}`}
          >
            <IconoBolsa className="h-[18px] w-[18px]" />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="min-w-0 flex-1 text-[16px] font-bold leading-snug tracking-tight text-texto">
                {producto.nombre}
              </h2>

              {variacionActual && (
                <span
                  className={`tnum shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${estilosBadgeVariacion(
                    variacionActual.estado,
                  )}`}
                >
                  {variacionActual.texto}
                </span>
              )}
            </div>

            {ultima ? (
              <>
                <p className="mt-1.5 text-[12px] leading-snug text-texto-suave">
                  {nombreCategoria} · {proveedor} · Pack x{ultima.unidades_por_pack} ·{' '}
                  {formatoFecha(ultima.fecha)}
                </p>
                <p className="tnum mt-0.5 text-[12px] leading-snug text-texto-tenue">
                  {historial.length === 1
                    ? '1 compra'
                    : `${historial.length} compras · anterior: ${formatoSoles(
                        anterior.precio_pack,
                      )} (${formatoFechaCorta(anterior.fecha)})`}
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-[12px] text-texto-suave">
                {nombreCategoria} · {proveedor} · Sin compras registradas
              </p>
            )}
          </div>
        </div>

        {(ultima?.fecha_vencimiento || tienePerdida) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 pl-[46px] text-[11px]">
            {ultima?.fecha_vencimiento && (
              <span className="inline-flex items-center gap-1 text-texto-suave">
                <span>
                  Vence el{' '}
                  <strong className="font-semibold text-texto">
                    {formatoFecha(ultima.fecha_vencimiento)}
                  </strong>
                </span>
                <AlertaVencimiento
                  diasRestantes={diasHastaVencimiento(ultima.fecha_vencimiento)}
                />
              </span>
            )}
            {tienePerdida && (
              <span className="font-semibold text-peligro">Venta a pérdida</span>
            )}
          </div>
        )}
      </header>

      {/* 2. Tabla de rentabilidad */}
      {ultima ? (
        <section
          aria-label="Tabla de rentabilidad"
          className="border-t border-separador px-4 py-3"
        >
          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,1.35fr)] items-baseline gap-x-2 gap-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.02em] text-texto-tenue">
              S/
            </span>
            <span className="text-right text-[11px] font-semibold text-texto-suave">Costo</span>
            <span className="text-right text-[11px] font-semibold text-texto-suave">Venta</span>
            <span className="text-right text-[11px] font-semibold text-texto-suave">Ganancia</span>

            {filasRentabilidad.map((fila) => (
              <div key={fila.clave} className="contents">
                <span className="truncate text-[12px] font-medium text-texto-suave">
                  {fila.etiqueta}
                </span>
                <span className="tnum text-right text-[14px] font-semibold text-texto">
                  {formatoMonto(fila.costo)}
                </span>
                <span
                  className={`tnum text-right text-[14px] font-semibold ${
                    fila.venta !== null ? 'text-texto' : 'text-texto-tenue'
                  }`}
                >
                  {formatoMonto(fila.venta)}
                </span>
                <span className="tnum whitespace-nowrap text-right">
                  <span className={`text-[14px] font-semibold ${colorGanancia(fila.ganancia)}`}>
                    {formatoMonto(fila.ganancia)}
                  </span>
                  {fila.margen !== null && (
                    <span className="ml-1 text-[11px] font-medium text-texto-tenue">
                      ({fila.margen}%)
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="border-t border-separador px-4 py-3">
          <p className="text-[12px] text-texto-suave">
            Agrega una compra para calcular costos y rentabilidad.
          </p>
        </div>
      )}

      {/* 3. Historial */}
      <section aria-label="Historial de compras" className="border-t border-separador px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.02em] text-texto-suave">
            Historial
          </h3>
          <button
            type="button"
            onClick={() => onAgregarCompra(producto)}
            className={`inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[12px] font-semibold text-white shadow-sm transition-[transform,opacity] duration-150 active:scale-[0.97] ${tema.fondo}`}
          >
            <IconoMas className="h-3.5 w-3.5" />
            Agregar
          </button>
        </div>

        {historial.length === 0 ? (
          <p className="mt-2 text-[12px] text-texto-tenue">Sin compras todavía.</p>
        ) : (
          <>
            <ul className="mt-2 divide-y divide-separador">
              {comprasVisibles.map((compra, indice) => {
                const compraAnterior = historial[indice + 1] ?? null;
                const variacion = calcularVariacionPack(
                  compra.precio_pack,
                  compraAnterior?.precio_pack ?? null,
                );
                const abierta = compraDetalleId === compra.id;
                return (
                  <li key={compra.id} className="first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 py-1.5">
                      <p className="tnum min-w-0 flex-1 text-[12px] leading-snug text-texto-suave">
                        <span className="font-semibold text-texto">
                          {formatoFecha(compra.fecha)}
                        </span>
                        {' · '}
                        <span className="font-medium text-texto">
                          {formatoSoles(compra.precio_pack)}
                        </span>
                        {' · '}
                        <span>{formatoSoles(compra.costoUnidad)}/u</span>
                        {' · '}
                        <span className={`font-semibold ${colorTextoVariacion(variacion.estado)}`}>
                          {variacion.texto}
                        </span>
                      </p>

                      <div className="flex shrink-0 items-center">
                        <button
                          type="button"
                          onClick={() =>
                            setCompraDetalleId((actual) => (actual === compra.id ? null : compra.id))
                          }
                          aria-expanded={abierta}
                          aria-label={
                            abierta
                              ? `Ocultar rentabilidad de la compra del ${formatoFecha(compra.fecha)}`
                              : `Ver rentabilidad de la compra del ${formatoFecha(compra.fecha)}`
                          }
                          title="Ver rentabilidad y datos"
                          className={`flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 ${
                            abierta
                              ? `${tema.fondoSuave} ${tema.texto}`
                              : 'text-texto-suave active:bg-relleno'
                          }`}
                        >
                          <IconoOjo abierto={!abierta} className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditarCompra(compra)}
                          aria-label={`Editar compra del ${formatoFecha(compra.fecha)}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-texto-suave transition active:scale-95 active:bg-relleno"
                        >
                          <IconoEditar className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEliminarCompra(compra)}
                          aria-label={`Eliminar compra del ${formatoFecha(compra.fecha)}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-peligro transition active:scale-95 active:bg-peligro-suave"
                        >
                          <IconoEliminar className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {abierta && (
                      <DetalleCompraHistorial compra={compra} variacionPack={variacion} />
                    )}
                  </li>
                );
              })}
            </ul>

            {historial.length > 2 && (
              <button
                type="button"
                onClick={() => setVerTodo((actual) => !actual)}
                className={`mt-2 inline-flex min-h-9 items-center text-[12px] font-semibold transition active:opacity-70 ${tema.texto}`}
              >
                {verTodo ? 'ocultar' : `ver todo (${historial.length}) ›`}
              </button>
            )}
          </>
        )}
      </section>

      {/* Acciones del producto */}
      <footer className="grid grid-cols-2 border-t border-separador bg-superficie-2/40">
        <button
          type="button"
          onClick={() => onEditarProducto(producto)}
          className="flex min-h-11 items-center justify-center gap-1.5 border-r border-separador text-[12px] font-semibold text-texto-suave transition active:bg-relleno"
        >
          <IconoEditar className="h-3.5 w-3.5" />
          Editar producto
        </button>
        <button
          type="button"
          onClick={() => onEliminarProducto(producto)}
          className="flex min-h-11 items-center justify-center gap-1.5 text-[12px] font-semibold text-peligro transition active:bg-peligro-suave"
        >
          <IconoEliminar className="h-3.5 w-3.5" />
          Eliminar
        </button>
      </footer>
    </article>
  );
}
