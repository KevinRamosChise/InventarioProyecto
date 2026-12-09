import { analizarHistorial } from '../lib/calculos.js';
import { formatoFecha, formatoSoles, formatoSolesOpcional } from '../lib/formato.js';
import { TEMAS } from '../lib/temas.js';
import EtiquetaVariacion from './EtiquetaVariacion.jsx';
import {
  IconoBolsa,
  IconoCerrar,
  IconoEditar,
  IconoEliminar,
  IconoEtiqueta,
  IconoMas,
} from './Iconos.jsx';
import Modal from './Modal.jsx';

function colorGanancia(valor) {
  if (valor < 0) return 'text-peligro';
  if (valor > 0) return 'text-exito';
  return 'text-texto-suave';
}

function Metrica({ etiqueta, valor, color = 'text-texto' }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-medium leading-tight text-texto-suave">{etiqueta}</dt>
      <dd className={`tnum mt-0.5 text-[13px] font-semibold ${color}`}>{valor}</dd>
    </div>
  );
}

function FilaDetalle({ etiqueta, valor }) {
  return (
    <div className="flex justify-between gap-3 py-1.5 border-b border-separador/50 last:border-0">
      <span className="text-[12.5px] text-texto-suave">{etiqueta}</span>
      <span className="tnum text-[12.5px] font-semibold text-texto truncate">{valor}</span>
    </div>
  );
}

export default function VerProducto({ producto, onCerrar, onEditar, onAgregarCompra }) {
  const tema = TEMAS[producto.inventario] ?? TEMAS.abarrotes;
  const historial = analizarHistorial(producto.compras);
  const ultima = historial[0] ?? null;

  const ventas = [];
  if (ultima?.ventaUnidadDefinida) {
    ventas.push(`venta ${formatoSoles(ultima.ventaUnidad)} por unidad`);
  }
  if (ultima?.ventaPackDefinida) {
    ventas.push(`${formatoSoles(ultima.ventaPack)} el pack`);
  }

  return (
    <Modal
      titulo={producto.nombre}
      subtitulo={producto.detalle ?? 'Sin detalle'}
      etiqueta={tema.nombre}
      onCerrar={onCerrar}
    >
      <div className="space-y-5">
        {/* Información del producto */}
        <section>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-texto-suave mb-3">
            <span className="h-2 w-2 rounded-full bg-texto" />
            Información del producto
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <FilaDetalle etiqueta="Inventario">
              {tema.nombre}
            </FilaDetalle>
            <FilaDetalle etiqueta="Categoría">
              {producto.categoria?.nombre ?? 'Sin categoría'}
            </FilaDetalle>
            <FilaDetalle etiqueta="Detalle">
              {producto.detalle ?? '—'}
            </FilaDetalle>
            <FilaDetalle etiqueta="Registrado">
              {formatoFecha(producto.creado_en)}
            </FilaDetalle>
          </div>
          {producto.categoria && (
            <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-relleno px-2.5 py-0.5 text-[10.5px] font-medium text-texto-suave">
              <IconoEtiqueta className="h-3 w-3 shrink-0 opacity-80" />
              <span className="truncate">{producto.categoria.nombre}</span>
            </div>
          )}
        </section>

        {/* Última compra */}
        {ultima ? (
          <section>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-texto-suave mb-3">
              <span className="h-2 w-2 rounded-full bg-texto" />
              Última compra · {formatoFecha(ultima.fecha)}
            </p>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-3">
              <div className="min-w-0">
                <Metrica etiqueta="Costo / unidad" valor={formatoSoles(ultima.costoUnidad)} />
              </div>
              <div className="min-w-0">
                <Metrica
                  etiqueta="Venta / unidad"
                  valor={
                    ultima.ventaUnidadDefinida
                      ? formatoSoles(ultima.ventaUnidad)
                      : '—'
                  }
                  color={ultima.ventaUnidadDefinida ? 'text-texto' : 'text-texto-tenue'}
                />
              </div>
              <div className="min-w-0">
                <Metrica
                  etiqueta="Venta / pack"
                  valor={ultima.ventaPackDefinida ? formatoSoles(ultima.ventaPack) : '—'}
                  color={ultima.ventaPackDefinida ? 'text-texto' : 'text-texto-tenue'}
                />
              </div>
              <div className="min-w-0">
                <Metrica
                  etiqueta="Ganancia / unidad"
                  valor={formatoSolesOpcional(ultima.gananciaUnidad)}
                  color={colorGanancia(ultima.gananciaUnidad)}
                />
              </div>
              <div className="min-w-0">
                <Metrica
                  etiqueta="Ganancia / pack"
                  valor={formatoSolesOpcional(ultima.gananciaPack)}
                  color={colorGanancia(ultima.gananciaPack)}
                />
              </div>
            </dl>

            <div className="mt-3 text-[11px] text-texto-tenue leading-relaxed">
              Pack de {ultima.unidades_por_pack} unid. a{' '}
              {formatoSoles(ultima.precio_pack)}
              {ventas.length > 0 ? ` · ${ventas.join(' · ')}` : ''}
            </div>

            <EtiquetaVariacion variacion={ultima.variacion} />

            {((ultima.gananciaUnidad !== null && ultima.gananciaUnidad < 0) ||
              (ultima.gananciaPack !== null && ultima.gananciaPack < 0)) && (
              <p className="mt-2 text-[11px] font-semibold text-peligro">
                Estás vendiendo a pérdida.
              </p>
            )}
          </section>
        ) : (
          <section className="rounded-[16px] bg-superficie-2 p-5 text-center ring-1 ring-separador">
            <p className="text-[12.5px] text-texto-suave">
              Este producto todavía no tiene compras registradas.
            </p>
          </section>
        )}

        {/* Historial de compras */}
        {historial.length > 0 && (
          <section>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-texto-suave mb-3">
              <span className="h-2 w-2 rounded-full bg-texto" />
              Historial de compras ({historial.length})
            </p>
            <ul className="space-y-2">
              {historial.map((compra) => {
                const perdida =
                  (compra.gananciaUnidad !== null && compra.gananciaUnidad < 0) ||
                  (compra.gananciaPack !== null && compra.gananciaPack < 0);
                return (
                  <li
                    key={compra.id}
                    className="rounded-[14px] bg-superficie p-3 ring-1 ring-separador"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-[12px] font-semibold text-texto">
                        {formatoFecha(compra.fecha)}
                      </p>
                      <EtiquetaVariacion variacion={compra.variacion} />
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-texto-suave">
                      Pack de {compra.unidades_por_pack} unid. a{' '}
                      {formatoSoles(compra.precio_pack)}
                      {(() => {
                        const v = [];
                        if (compra.ventaUnidadDefinida) {
                          v.push(`venta ${formatoSoles(compra.ventaUnidad)} /u`);
                        }
                        if (compra.ventaPackDefinida) {
                          v.push(`${formatoSoles(compra.ventaPack)} el pack`);
                        }
                        return v.length > 0 ? ` · ${v.join(' · ')}` : '';
                      })()}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                      <div className="min-w-0">
                        <Metrica etiqueta="Costo/u" valor={formatoSoles(compra.costoUnidad)} />
                      </div>
                      <div className="min-w-0">
                        <Metrica
                          etiqueta="Gan./u"
                          valor={formatoSolesOpcional(compra.gananciaUnidad)}
                          color={colorGanancia(compra.gananciaUnidad)}
                        />
                      </div>
                      <div className="min-w-0">
                        <Metrica
                          etiqueta="Gan./pack"
                          valor={formatoSolesOpcional(compra.gananciaPack)}
                          color={colorGanancia(compra.gananciaPack)}
                        />
                      </div>
                    </div>
                    {perdida && (
                      <p className="mt-2 text-[10.5px] font-semibold text-peligro">
                        Venta a pérdida en esta compra.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            onCerrar();
            onEditar(producto);
          }}
          className="flex min-h-12 items-center justify-center gap-1.5 rounded-[12px] px-3 text-[12px] font-semibold text-texto bg-superficie-2 ring-1 ring-separador transition active:scale-95"
        >
          <IconoEditar className="h-4 w-4" />
          Editar producto
        </button>
        <button
          type="button"
          onClick={() => {
            onCerrar();
            onAgregarCompra(producto);
          }}
          className={`flex min-h-12 items-center justify-center gap-1.5 rounded-[12px] px-3 text-[12px] font-semibold text-white shadow-sm transition active:scale-95 ${tema.fondo}`}
        >
          <IconoMas className="h-4 w-4" />
          Agregar compra
        </button>
      </div>
    </Modal>
  );
}
