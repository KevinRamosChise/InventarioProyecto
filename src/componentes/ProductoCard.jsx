import { useState } from 'react';
import { analizarHistorial } from '../lib/calculos.js';
import { formatoFecha, formatoSoles, formatoSolesOpcional } from '../lib/formato.js';
import { TEMAS } from '../lib/temas.js';
import EtiquetaVariacion from './EtiquetaVariacion.jsx';
import {
  IconoBolsa,
  IconoChevron,
  IconoEditar,
  IconoEliminar,
  IconoEtiqueta,
  IconoMas,
  IconoOjo,
} from './Iconos.jsx';

function colorGanancia(valor) {
  if (valor < 0) return 'text-peligro';
  if (valor > 0) return 'text-exito';
  return 'text-texto-suave';
}

function Metrica({ etiqueta, valor, color = 'text-texto' }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10.5px] font-medium leading-tight text-texto-suave">{etiqueta}</dt>
      <dd className={`tnum mt-1 truncate text-[14px] font-semibold ${color}`}>{valor}</dd>
    </div>
  );
}

function HistorialItem({ compra, onEditar, onEliminar }) {
  const perdida =
    (compra.gananciaUnidad !== null && compra.gananciaUnidad < 0) ||
    (compra.gananciaPack !== null && compra.gananciaPack < 0);

  const ventas = [];
  if (compra.ventaUnidadDefinida) {
    ventas.push(`venta ${formatoSoles(compra.ventaUnidad)} por unidad`);
  }
  if (compra.ventaPackDefinida) {
    ventas.push(`${formatoSoles(compra.ventaPack)} el pack`);
  }

  return (
    <li className="rounded-[16px] bg-superficie p-3.5 ring-1 ring-separador">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-texto">{formatoFecha(compra.fecha)}</p>
        <EtiquetaVariacion variacion={compra.variacion} />
      </div>

      <p className="mt-1 text-[11.5px] leading-relaxed text-texto-suave">
        Pack de {compra.unidades_por_pack} unid. a {formatoSoles(compra.precio_pack)}
        {ventas.length > 0 ? ` · ${ventas.join(' · ')}` : ''}
      </p>

      <dl className="mt-3 grid grid-cols-3 divide-x divide-separador rounded-[12px] bg-superficie-2 px-1 py-2.5">
        <div className="px-2">
          <Metrica etiqueta="Costo/u" valor={formatoSoles(compra.costoUnidad)} />
        </div>
        <div className="px-2">
          <Metrica
            etiqueta="Gan./u"
            valor={formatoSolesOpcional(compra.gananciaUnidad)}
            color={colorGanancia(compra.gananciaUnidad)}
          />
        </div>
        <div className="px-2">
          <Metrica
            etiqueta="Gan./pack"
            valor={formatoSolesOpcional(compra.gananciaPack)}
            color={colorGanancia(compra.gananciaPack)}
          />
        </div>
      </dl>

      {perdida && (
        <p className="mt-2 text-[11px] font-semibold text-peligro">
          Venta a pérdida en esta compra.
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onEditar(compra)}
          className="flex min-h-12 items-center justify-center gap-1.5 rounded-[11px] bg-superficie-2 text-[12px] font-semibold text-texto transition active:scale-[0.99]"
        >
          <IconoEditar className="h-4 w-4" />
          Editar
        </button>
        <button
          type="button"
          onClick={() => onEliminar(compra)}
          className="flex min-h-12 items-center justify-center gap-1.5 rounded-[11px] bg-peligro-suave text-[12px] font-semibold text-peligro transition active:scale-[0.99]"
        >
          <IconoEliminar className="h-4 w-4" />
          Eliminar
        </button>
      </div>
    </li>
  );
}

function ResumenUltimaCompra({ compra }) {
  const ventas = [];
  if (compra.ventaUnidadDefinida) {
    ventas.push(`venta ${formatoSoles(compra.ventaUnidad)} por unidad`);
  }
  if (compra.ventaPackDefinida) {
    ventas.push(`${formatoSoles(compra.ventaPack)} el pack`);
  }

  const gananciaColor =
    compra.gananciaUnidad !== null && compra.gananciaUnidad < 0
      ? 'text-peligro'
      : compra.gananciaUnidad !== null && compra.gananciaUnidad > 0
        ? 'text-exito'
        : 'text-texto-suave';

  return (
    <section className="rounded-[16px] bg-superficie-2 p-4 ring-1 ring-separador">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-texto-suave mb-3">
        <span className="h-2 w-2 rounded-full bg-texto" />
        Última compra · {formatoFecha(compra.fecha)}
      </p>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-3">
        <div className="min-w-0">
          <dt className="text-[10px] font-medium text-texto-suave">Costo / unidad</dt>
          <dd className="tnum mt-1 text-[13px] font-semibold text-texto">
            {formatoSoles(compra.costoUnidad)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[10px] font-medium text-texto-suave">Venta / unidad</dt>
          <dd className={`tnum mt-1 text-[13px] font-semibold ${
            compra.ventaUnidadDefinida ? 'text-texto' : 'text-texto-tenue'
          }`}>
            {compra.ventaUnidadDefinida ? formatoSoles(compra.ventaUnidad) : '—'}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[10px] font-medium text-texto-suave">Venta / pack</dt>
          <dd className={`tnum mt-1 text-[13px] font-semibold ${
            compra.ventaPackDefinida ? 'text-texto' : 'text-texto-tenue'
          }`}>
            {compra.ventaPackDefinida ? formatoSoles(compra.ventaPack) : '—'}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[10px] font-medium text-texto-suave">Ganancia / unidad</dt>
          <dd className={`tnum mt-1 text-[13px] font-semibold ${gananciaColor}`}>
            {formatoSolesOpcional(compra.gananciaUnidad)}
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-[11px] text-texto-tenue">
        Pack de {compra.unidades_por_pack} unid. a {formatoSoles(compra.precio_pack)}
        {ventas.length > 0 ? ` · ${ventas.join(' · ')}` : ''}
      </p>

      {(compra.gananciaUnidad !== null && compra.gananciaUnidad < 0) ||
        (compra.gananciaPack !== null && compra.gananciaPack < 0) && (
          <p className="mt-2.5 text-[11px] font-semibold text-peligro">
            Estás vendiendo a pérdida.
          </p>
        )}
    </section>
  );
}

export default function ProductoCard({
  producto,
  expandido,
  onToggle,
  onAgregarCompra,
  onEditarCompra,
  onEliminarCompra,
  onEditarProducto,
  onEliminarProducto,
}) {
  const tema = TEMAS[producto.inventario] ?? TEMAS.abarrotes;
  const historial = analizarHistorial(producto.compras);
  const ultima = historial[0] ?? null;
  const [verUltima, setVerUltima] = useState(false);

  return (
    <article
      className={`overflow-hidden rounded-[20px] bg-superficie ring-1 ring-separador transition-shadow ${
        expandido ? 'shadow-[var(--shadow-elevada)]' : 'shadow-[var(--shadow-tarjeta)]'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expandido}
        className="block w-full p-4 text-left transition active:bg-relleno/40"
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${tema.fondoSuave} ${tema.texto}`}
          >
            <IconoBolsa className="h-5 w-5" />
          </span>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[15px] font-semibold tracking-tight text-texto">
              {producto.nombre}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              {producto.categoria && (
                <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-relleno px-2 py-0.5 text-[10.5px] font-medium text-texto-suave">
                  <IconoEtiqueta className="h-3 w-3 shrink-0 opacity-80" />
                  <span className="truncate">{producto.categoria.nombre}</span>
                </span>
              )}
              <p className="min-w-0 flex-1 truncate text-[12px] text-texto-suave">
                {producto.detalle ||
                  `${historial.length} compra${historial.length === 1 ? '' : 's'} registrada${
                    historial.length === 1 ? '' : 's'
                  }`}
              </p>
            </div>

            {ultima && (
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-texto-tenue">
                <span className="h-1.5 w-1.5 rounded-full bg-texto-tenue" />
                Última {formatoFecha(ultima.fecha)} ·
                {formatoSoles(ultima.precio_pack)} el pack
                {ultima.gananciaUnidad !== null && (
                  <span className={`ml-1.5 font-semibold ${colorGanancia(ultima.gananciaUnidad)}`}>
                    {formatoSolesOpcional(ultima.gananciaUnidad)} /u
                  </span>
                )}
              </p>
            )}
          </div>

          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-relleno text-texto-tenue">
            <IconoChevron
              className={`h-4 w-4 transition-transform duration-300 ${expandido ? 'rotate-180' : ''}`}
            />
          </span>
        </div>
      </button>

      {expandido && (
        <div className="animar-vista border-t border-separador bg-superficie-2/70 p-3.5">
          <div className="mb-3 flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2">
              <h3 className="text-[13px] font-semibold text-texto">Historial</h3>
              <span className="rounded-full bg-relleno px-2 py-0.5 text-[10px] font-semibold text-texto-suave">
                {historial.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAgregarCompra(producto)}
                className={`flex min-h-12 items-center gap-1.5 rounded-[12px] px-3.5 text-[12px] font-semibold text-white shadow-sm transition active:scale-[0.98] ${tema.fondo}`}
              >
                <IconoMas className="h-4 w-4" />
                Agregar compra
              </button>
              {ultima && (
                <button
                  type="button"
                  onClick={() => setVerUltima(!verUltima)}
                  className="flex min-h-12 items-center gap-1.5 rounded-[12px] px-3 text-[12px] font-semibold text-texto bg-superficie-2 ring-1 ring-separador transition active:scale-[0.98]"
                >
                  <IconoOjo className={`h-4 w-4 ${verUltima ? 'text-peligro' : 'text-texto-suave'}`} />
                  Ver última compra
                </button>
              )}
            </div>
          </div>

          {verUltima && ultima && <ResumenUltimaCompra compra={ultima} />}

          {historial.length === 0 ? (
            <p className="rounded-[16px] bg-superficie p-4 text-center text-[13px] text-texto-suave ring-1 ring-separador">
              Este producto todavía no tiene compras.
            </p>
          ) : (
            <ul className={`space-y-2.5 ${verUltima ? 'mt-4' : ''}`}>
              {historial.map((compra) => (
                <HistorialItem
                  key={compra.id}
                  compra={compra}
                  onEditar={onEditarCompra}
                  onEliminar={onEliminarCompra}
                />
              ))}
            </ul>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onEditarProducto(producto)}
              className="flex min-h-12 items-center justify-center gap-2 rounded-[12px] bg-superficie text-[12px] font-semibold text-texto ring-1 ring-separador transition active:scale-[0.99]"
            >
              <IconoEditar className="h-4 w-4" />
              Editar producto
            </button>
            <button
              type="button"
              onClick={() => onEliminarProducto(producto)}
              className="flex min-h-12 items-center justify-center gap-2 rounded-[12px] bg-superficie text-[12px] font-semibold text-peligro ring-1 ring-separador transition active:scale-[0.99]"
            >
              <IconoEliminar className="h-4 w-4" />
              Eliminar
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
