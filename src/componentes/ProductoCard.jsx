import { analizarHistorial } from '../lib/calculos.js';
import { formatoFecha, formatoSoles, formatoSolesOpcional } from '../lib/formato.js';
import { obtenerProductosProximosAVencer } from '../lib/datos.js';
import { TEMAS } from '../lib/temas.js';
import EtiquetaVariacion from './EtiquetaVariacion.jsx';
import {
  IconoAlerta,
  IconoBolsa,
  IconoChevron,
  IconoEditar,
  IconoEliminar,
  IconoEtiqueta,
  IconoMas,
} from './Iconos.jsx';

function colorGanancia(valor) {
  if (valor < 0) return 'text-peligro';
  if (valor > 0) return 'text-exito';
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

/** Badge de alerta cuando el producto está próximo a vencer. */
function AlertaVencimiento({ diasRestantes }) {
  const proximo = diasRestantes !== null && diasRestantes <= 10 && diasRestantes >= 0;
  if (!proximo) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-peligro-suave px-2 py-0.5 text-[10px] font-semibold text-peligro">
      <IconoAlerta className="h-3 w-3 shrink-0" />
      {diasRestantes === 0 ? 'Vence hoy' : `Vence en ${diasRestantes} día${diasRestantes !== 1 ? 's' : ''}`}
    </span>
  );
}

function Metrica({ etiqueta, valor, color = 'text-texto' }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10.5px] font-medium leading-tight text-texto-suave">{etiqueta}</dt>
      <dd className={`tnum mt-1 truncate text-[14px] font-semibold ${color}`}>{valor}</dd>
    </div>
  );
}

/** Celda reutilizable del resumen de rentabilidad (etiqueta arriba, monto abajo). */
function Celda({ etiqueta, valor, color = 'text-texto', colSpan }) {
  return (
    <div
      className="min-w-0"
      style={{ gridColumn: colSpan ? `span ${colSpan}` : 'span 1' }}
    >
      <dt className="text-[10px] font-medium leading-tight text-texto-suave">
        {etiqueta}
      </dt>
      <dd className={`tnum mt-0.5 text-[14px] font-semibold ${color}`}>
        {valor}
      </dd>
    </div>
  );
}

/** Resumen de rentabilidad: 6 métricas en cuadrícula de 3 columnas y
 * la séptima debajo ocupando el ancho disponible. */
function ResumenRentabilidad({ compra }) {
  const costoPack = compra.costoUnidad * compra.unidades_por_pack;
  const ventaPackDefinida = compra.ventaPackDefinida;
  const ventaPack = ventaPackDefinida ? compra.ventaPack : null;
  const ventaUnidadDefinida = compra.ventaUnidadDefinida;
  const ventaUnidad = ventaUnidadDefinida ? compra.ventaUnidad : null;

  const gananciaU = compra.gananciaUnidad;

  // Ganancia pack (unidades): vender todas las unidades individualmente
  const gananciaPackUnidades =
    ventaUnidad !== null ? ventaUnidad * compra.unidades_por_pack - costoPack : null;

  // Ganancia pack (venta completa): vender el pack completo
  const gananciaPackCompleta =
    ventaPack !== null ? ventaPack - costoPack : null;

  const colorGananciaU =
    gananciaU !== null && gananciaU < 0
      ? 'text-peligro'
      : gananciaU !== null && gananciaU > 0
        ? 'text-exito'
        : 'text-texto-suave';
  const colorGananciaPackUnidades =
    gananciaPackUnidades !== null && gananciaPackUnidades < 0
      ? 'text-peligro'
      : gananciaPackUnidades !== null && gananciaPackUnidades > 0
        ? 'text-exito'
        : 'text-texto-suave';
  const colorGananciaPackCompleta =
    gananciaPackCompleta !== null && gananciaPackCompleta < 0
      ? 'text-peligro'
      : gananciaPackCompleta !== null && gananciaPackCompleta > 0
        ? 'text-exito'
        : 'text-texto-suave';

  return (
    <div className="mt-4 grid grid-cols-3 gap-x-2 gap-y-2 text-[11px]">
      <Celda etiqueta="Costo/u" valor={formatoSoles(compra.costoUnidad)} />
      <Celda
        etiqueta="Venta/u"
        valor={ventaUnidadDefinida ? formatoSoles(ventaUnidad) : '—'}
        color={ventaUnidadDefinida ? 'text-texto' : 'text-texto-tenue'}
      />
      <Celda
        etiqueta="Ganancia/u"
        valor={formatoSolesOpcional(gananciaU)}
        color={colorGananciaU}
      />
      <Celda etiqueta="Costo/pack" valor={formatoSoles(costoPack)} />
      <Celda
        etiqueta="Venta/pack"
        valor={formatoSolesOpcional(ventaPack)}
        color={ventaPackDefinida ? 'text-texto' : 'text-texto-tenue'}
      />
      <Celda
        etiqueta="Ganancia/u"
        valor={formatoSolesOpcional(gananciaPackUnidades)}
        color={colorGananciaPackUnidades}
      />
      <Celda
        etiqueta="Ganancia pack (venta completa)"
        colSpan={3}
        valor={formatoSolesOpcional(gananciaPackCompleta)}
        color={colorGananciaPackCompleta}
      />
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

      <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-2 text-[11px]">
        <Celda etiqueta="Costo/u" valor={formatoSoles(compra.costoUnidad)} />
        <Celda
          etiqueta="Venta/u"
          valor={
            compra.ventaUnidadDefinida
              ? formatoSoles(compra.ventaUnidad)
              : '—'
          }
          color={compra.ventaUnidadDefinida ? 'text-texto' : 'text-texto-tenue'}
        />
        <Celda
          etiqueta="Ganancia/u"
          valor={formatoSolesOpcional(compra.gananciaUnidad)}
          color={colorGanancia(compra.gananciaUnidad)}
        />
        <Celda
          etiqueta="Costo/pack"
          valor={formatoSoles(compra.costoUnidad * compra.unidades_por_pack)}
        />
        <Celda
          etiqueta="Venta/pack"
          valor={formatoSolesOpcional(compra.ventaPack)}
          color={compra.ventaPack !== null ? 'text-texto' : 'text-texto-tenue'}
        />
        <Celda
          etiqueta="Ganancia pack (unidades)"
          valor={
            compra.ventaUnidadDefinida
              ? formatoSolesOpcional(
                  compra.ventaUnidad *
                    compra.unidades_por_pack -
                    compra.costoUnidad * compra.unidades_por_pack
                )
              : '—'
          }
          color={
            compra.ventaUnidadDefinida
              ? colorGanancia(
                  compra.ventaUnidad *
                    compra.unidades_por_pack -
                    compra.costoUnidad * compra.unidades_por_pack
                )
              : 'text-texto-suave'
          }
        />
        <Celda
          etiqueta="Ganancia pack (venta completa)"
          colSpan={3}
          valor={formatoSolesOpcional(compra.gananciaPack)}
          color={colorGanancia(compra.gananciaPack)}
        />
      </div>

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
          </div>

          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-relleno text-texto-tenue">
            <IconoChevron
              className={`h-4 w-4 transition-transform duration-300 ${expandido ? 'rotate-180' : ''}`}
            />
          </span>
        </div>

        {ultima ? (
          <>
            <ResumenRentabilidad compra={ultima} />

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-texto-tenue">
                {formatoFecha(ultima.fecha)} · pack {ultima.unidades_por_pack} ·{' '}
                {formatoSoles(ultima.precio_pack)}
              </p>
              {producto.fecha_vencimiento && (
                <>
                  <span className="h-3 w-0.5 bg-separador mx-1" />
                  <span className="flex items-center gap-1 text-[11px] text-texto-suave">
                    <span className="text-texto-suave">Vencimiento</span>
                    <span className="ml-0.5 font-semibold text-texto">
                      {formatoFecha(producto.fecha_vencimiento)}
                    </span>
                    <AlertaVencimiento diasRestantes={diasHastaVencimiento(producto.fecha_vencimiento)} />
                  </span>
                </>
              )}
              <EtiquetaVariacion variacion={ultima.variacion} />
            </div>

            {((ultima.gananciaUnidad !== null && ultima.gananciaUnidad < 0) ||
              (ultima.gananciaPack !== null && ultima.gananciaPack < 0)) && (
              <p className="mt-2 text-[11px] font-semibold text-peligro">
                Estás vendiendo a pérdida.
              </p>
            )}
          </>
        ) : (
          <p className="mt-4 rounded-[12px] bg-superficie-2 px-3 py-2.5 text-[12px] text-texto-suave">
            Sin compras registradas.
          </p>
        )}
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
            <button
              type="button"
              onClick={() => onAgregarCompra(producto)}
              className={`flex min-h-12 items-center gap-1.5 rounded-[12px] px-3.5 text-[12px] font-semibold text-white shadow-sm transition active:scale-[0.98] ${tema.fondo}`}
            >
              <IconoMas className="h-4 w-4" />
              Agregar compra
            </button>
          </div>

          {historial.length === 0 ? (
            <p className="rounded-[16px] bg-superficie p-4 text-center text-[13px] text-texto-suave ring-1 ring-separador">
              Este producto todavía no tiene compras.
            </p>
          ) : (
            <ul className="space-y-2.5">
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
