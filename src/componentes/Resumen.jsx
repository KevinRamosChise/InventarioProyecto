import { useMemo } from 'react';
import { analizarHistorial } from '../lib/calculos.js';
import { formatoFecha, formatoSoles, formatoSolesOpcional } from '../lib/formato.js';
import { LISTA_INVENTARIOS, TEMAS } from '../lib/temas.js';
import { BannerError, EsqueletoLista } from './Estados.jsx';
import {
  IconoAlerta,
  IconoBolsa,
  IconoChevron,
  IconoEtiqueta,
  IconoResumen,
  IconoTendencia,
} from './Iconos.jsx';

function useResumen(productos) {
  return useMemo(() => {
    const porInventario = { abarrotes: [], descartables: [] };
    const perdida = [];
    const subieron = [];
    const bajaron = [];
    const sinCompras = [];
    let compras = 0;
    let gananciaPack = 0;
    let ultima = null;

    for (const producto of productos) {
      if (porInventario[producto.inventario]) porInventario[producto.inventario].push(producto);
      compras += producto.compras.length;

      const historial = analizarHistorial(producto.compras);
      const actual = historial[0];
      if (!actual) {
        sinCompras.push(producto);
        continue;
      }

      const enPerdida =
        (actual.gananciaUnidad !== null && actual.gananciaUnidad < 0) ||
        (actual.gananciaPack !== null && actual.gananciaPack < 0);
      if (enPerdida) perdida.push({ producto, compra: actual });
      if (actual.gananciaPack !== null && actual.gananciaPack > 0) {
        gananciaPack += actual.gananciaPack;
      }
      if (actual.variacion?.estado === 'subio') subieron.push({ producto, compra: actual });
      if (actual.variacion?.estado === 'bajo') bajaron.push({ producto, compra: actual });

      const posterior =
        !ultima ||
        actual.fecha > ultima.fecha ||
        (actual.fecha === ultima.fecha &&
          String(actual.creado_en ?? '') > String(ultima.creado_en ?? ''));
      if (posterior) ultima = actual;
    }

    const proximosAVencer = productos
      .map((producto) => {
        const historial = analizarHistorial(producto.compras);
        const actual = historial[0];
        if (!actual || !actual.fecha_vencimiento) return null;
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const vencimiento = new Date(actual.fecha_vencimiento);
        vencimiento.setHours(0, 0, 0, 0);
        const diasRestantes = Math.ceil((vencimiento - hoy) / (1000 * 60 * 60 * 24));
        return { producto, compra: actual, diasRestantes };
      })
      .filter(
        (p) => p !== null && p.diasRestantes >= 0 && p.diasRestantes <= 10,
      )
      .sort((a, b) => a.diasRestantes - b.diasRestantes);

    return {
      total: productos.length,
      porInventario,
      compras,
      sinCompras,
      perdida,
      subieron,
      bajaron,
      gananciaPack,
      ultima,
      proximosAVencer,
    };
  }, [productos]);
}

function FilaMetrica({ etiqueta, valor, detalle, color = 'text-texto', Icono }) {
  return (
    <div className="min-w-0 rounded-[18px] bg-superficie p-4 ring-1 ring-separador">
      {Icono && (
        <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-[10px] bg-relleno text-texto-suave">
          <Icono className="h-4 w-4" />
        </span>
      )}
      <p className="text-[11px] font-medium text-texto-suave">{etiqueta}</p>
      <p className={`tnum mt-1 truncate text-[19px] font-semibold tracking-tight ${color}`}>
        {valor}
      </p>
      {detalle && <p className="mt-0.5 truncate text-[10.5px] text-texto-tenue">{detalle}</p>}
    </div>
  );
}

export default function Resumen({
  productos,
  categorias = [],
  cargando,
  error,
  onReintentar,
  onIrAInventario,
  onVerCategoria,
  onVerProducto,
}) {
  const datos = useResumen(productos);
  const { total, porInventario, compras, sinCompras, perdida, subieron, bajaron } = datos;

  const filasCategoria = useMemo(() => {
    const conteo = new Map();
    for (const producto of productos) {
      const clave = producto.categoria?.id ?? `sin-${producto.inventario}`;
      conteo.set(clave, (conteo.get(clave) ?? 0) + 1);
    }

    const filas = [];
    for (const clave of LISTA_INVENTARIOS) {
      const categoriasInventario = categorias
        .filter((categoria) => categoria.inventario === clave)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));

      for (const categoria of categoriasInventario) {
        filas.push({
          id: categoria.id,
          inventario: clave,
          nombre: categoria.nombre,
          cantidad: conteo.get(categoria.id) ?? 0,
        });
      }

      const sinCategoria = conteo.get(`sin-${clave}`) ?? 0;
      if (sinCategoria > 0) {
        filas.push({ id: 'sin', inventario: clave, nombre: 'Sin categoría', cantidad: sinCategoria });
      }
    }
    return filas;
  }, [productos, categorias]);

  return (
    <div className="animar-vista space-y-5">
      <header className="pt-1">
        <p className="text-[13px] font-medium text-texto-suave">Vista general</p>
        <h1 className="text-[34px] font-bold leading-tight tracking-[-0.03em]">Resumen</h1>
      </header>

      {error && (
        <BannerError
          mensaje={error}
          accion={
            <button
              type="button"
              onClick={onReintentar}
              className="min-h-12 shrink-0 rounded-full bg-peligro/10 px-3 text-[11px] font-semibold text-peligro"
            >
              Reintentar
            </button>
          }
        />
      )}

      {cargando ? (
        <EsqueletoLista />
      ) : total === 0 ? (
        <div className="rounded-[22px] bg-superficie px-6 py-12 text-center ring-1 ring-separador">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[18px] bg-relleno text-texto-tenue">
            <IconoResumen className="h-7 w-7" />
          </div>
          <h2 className="text-[16px] font-semibold">Todavía no hay datos</h2>
          <p className="mx-auto mt-1.5 max-w-xs text-[13px] leading-relaxed text-texto-suave">
            Cuando registres productos y compras verás aquí el estado de tu inventario.
          </p>
          <button
            type="button"
            onClick={() => onIrAInventario('abarrotes')}
            className="mt-5 min-h-12 rounded-[13px] bg-abarrotes px-5 text-[13px] font-semibold text-white shadow-sm transition active:scale-[0.98]"
          >
            Ir a Inventario
          </button>
        </div>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-[22px] bg-superficie p-5 ring-1 ring-separador shadow-[var(--shadow-tarjeta)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-abarrotes/10 blur-2xl"
            />
            <p className="text-[12px] font-medium text-texto-suave">Productos registrados</p>
            <p className="tnum mt-1 text-[46px] font-bold leading-none tracking-[-0.04em]">
              {total}
            </p>
            <p className="mt-1.5 text-[12px] text-texto-tenue">
              {compras} compras · {sinCompras.length} sin compras
            </p>

            <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-relleno">
              {LISTA_INVENTARIOS.map((clave) => {
                const cantidad = porInventario[clave].length;
                if (!cantidad) return null;
                return (
                  <span
                    key={clave}
                    className={TEMAS[clave].punto}
                    style={{ width: `${(cantidad / total) * 100}%` }}
                    title={`${TEMAS[clave].nombre}: ${cantidad}`}
                  />
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {LISTA_INVENTARIOS.map((clave) => (
                <span key={clave} className="flex items-center gap-1.5 text-[11.5px] text-texto-suave">
                  <span className={`h-2 w-2 rounded-full ${TEMAS[clave].punto}`} />
                  {TEMAS[clave].etiquetaCorta}
                  <span className="tnum font-semibold text-texto">
                    {porInventario[clave].length}
                  </span>
                </span>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-3">
            <FilaMetrica
              etiqueta="Ganancia estimada"
              valor={formatoSoles(datos.gananciaPack)}
              detalle="por pack, último precio"
              color="text-exito"
              Icono={IconoTendencia}
            />
            <FilaMetrica
              etiqueta="Última compra"
              valor={datos.ultima ? formatoFecha(datos.ultima.fecha) : '—'}
              detalle={datos.ultima ? `pack ${datos.ultima.unidades_por_pack} unid.` : 'sin compras'}
              Icono={IconoBolsa}
            />
          </div>

          <section className="tarjeta overflow-hidden">
            <div className="border-b border-separador px-4 py-3">
              <h2 className="text-[13px] font-semibold">Por inventario</h2>
            </div>
            <div className="divide-y divide-separador">
              {LISTA_INVENTARIOS.map((clave) => {
                const t = TEMAS[clave];
                const cantidad = porInventario[clave].length;
                return (
                  <button
                    key={clave}
                    type="button"
                    onClick={() => onIrAInventario(clave)}
                    className="fila-ajuste"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] ${t.fondoSuave} ${t.texto}`}
                    >
                      <IconoBolsa className="h-4.5 w-4.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium">{t.nombre}</span>
                      <span className="block truncate text-[11px] text-texto-tenue">
                        {t.descripcion}
                      </span>
                    </span>
                    <span className="tnum text-[13px] font-semibold text-texto-suave">{cantidad}</span>
                    <IconoChevron className="h-4 w-4 -rotate-90 text-texto-tenue" />
                  </button>
                );
              })}
            </div>
          </section>

          {filasCategoria.length > 0 && (
            <section className="tarjeta overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-separador px-4 py-3">
                <h2 className="text-[13px] font-semibold">Por categoría</h2>
                <span className="text-[11px] text-texto-tenue">
                  {filasCategoria.length} categoría{filasCategoria.length === 1 ? '' : 's'}
                </span>
              </div>
              <ul className="divide-y divide-separador">
                {filasCategoria.map((fila) => {
                  const t = TEMAS[fila.inventario];
                  return (
                    <li key={`${fila.inventario}-${fila.id}`}>
                      <button
                        type="button"
                        onClick={() => onVerCategoria?.(fila.inventario, fila.id)}
                        className="fila-ajuste"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] ${t.fondoSuave} ${t.texto}`}
                        >
                          <IconoEtiqueta className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium">
                            {fila.nombre}
                          </span>
                          <span className="block truncate text-[11px] text-texto-tenue">
                            {t.etiquetaCorta}
                          </span>
                        </span>
                        <span className="tnum text-[13px] font-semibold text-texto-suave">
                          {fila.cantidad}
                        </span>
                        <IconoChevron className="h-4 w-4 -rotate-90 text-texto-tenue" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="tarjeta overflow-hidden">
            <div className="border-b border-separador px-4 py-3">
              <h2 className="text-[13px] font-semibold">Salud de precios</h2>
            </div>
            <div className="divide-y divide-separador">
              <div className="flex min-h-12 items-center gap-3 px-4 py-3 text-[13px]">
                <span className="h-2 w-2 rounded-full bg-peligro" />
                <span className="flex-1">Subieron en su última compra</span>
                <span className="tnum font-semibold">{subieron.length}</span>
              </div>
              <div className="flex min-h-12 items-center gap-3 px-4 py-3 text-[13px]">
                <span className="h-2 w-2 rounded-full bg-exito" />
                <span className="flex-1">Bajaron en su última compra</span>
                <span className="tnum font-semibold">{bajaron.length}</span>
              </div>
              <div className="flex min-h-12 items-center gap-3 px-4 py-3 text-[13px]">
                <span className="h-2 w-2 rounded-full bg-peligro" />
                <span className="flex-1">Se venden a pérdida</span>
                <span className={`tnum font-semibold ${perdida.length ? 'text-peligro' : ''}`}>
                  {perdida.length}
                </span>
              </div>
            </div>
          </section>

          {perdida.length > 0 && (
            <section className="tarjeta overflow-hidden">
              <div className="flex items-center gap-2 border-b border-separador px-4 py-3">
                <IconoAlerta className="h-4 w-4 text-peligro" />
                <h2 className="text-[13px] font-semibold">Revisa estos precios</h2>
              </div>
              <ul className="divide-y divide-separador">
                {perdida.map(({ producto, compra }) => (
                  <li key={producto.id}>
                    <button
                      type="button"
                      onClick={() => onVerProducto(producto)}
                      className="fila-ajuste"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium">
                          {producto.nombre}
                        </span>
                        <span className="block truncate text-[11px] text-texto-tenue">
                          Costo {formatoSoles(compra.costoUnidad)} ·{' '}
                          {compra.ventaPackDefinida
                            ? `venta ${formatoSoles(compra.ventaPack)} el pack`
                            : `venta ${formatoSoles(compra.ventaUnidad)} /u`}
                        </span>
                      </span>
                      <span className="tnum text-[13px] font-semibold text-peligro">
                        {formatoSolesOpcional(
                          compra.gananciaPack !== null ? compra.gananciaPack : compra.gananciaUnidad,
                        )}
                      </span>
                      <IconoChevron className="h-4 w-4 -rotate-90 text-texto-tenue" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {proximosAVencer.length > 0 && (
            <section className="tarjeta overflow-hidden">
              <div className="flex items-center gap-2 border-b border-separador px-4 py-3">
                <IconoAlerta className="h-4 w-4 text-peligro" />
                <h2 className="text-[13px] font-semibold">Próximos a vencer</h2>
              </div>
              <ul className="divide-y divide-separador">
                {proximosAVencer.map(({ producto, compra, diasRestantes }) => (
                  <li key={producto.id}>
                    <button
                      type="button"
                      onClick={() => onVerProducto(producto)}
                      className="fila-ajuste"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium">
                          {producto.nombre}
                        </span>
                        <span className="block truncate text-[11px] text-texto-tenue">
                          Vence en {diasRestantes} día{diasRestantes !== 1 ? 's' : ''}
                          · {formatoFecha(compra.fecha_vencimiento)}
                        </span>
                      </span>
                      <span className={`tnum text-[13px] font-semibold ${
                        producto.diasRestantes <= 3 ? 'text-peligro' : 'text-texto-suave'
                      }`}>
                        {producto.diasRestantes === 0 ? 'Hoy' : producto.diasRestantes + 'd'}
                      </span>
                      <IconoChevron className="h-4 w-4 -rotate-90 text-texto-tenue" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {sinCompras.length > 0 && (
            <section className="tarjeta overflow-hidden">
              <div className="border-b border-separador px-4 py-3">
                <h2 className="text-[13px] font-semibold">Sin compras registradas</h2>
              </div>
              <ul className="divide-y divide-separador">
                {sinCompras.map((producto) => (
                  <li key={producto.id}>
                    <button
                      type="button"
                      onClick={() => onVerProducto(producto)}
                      className="fila-ajuste"
                    >
                      <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">
                        {producto.nombre}
                      </span>
                      <IconoChevron className="h-4 w-4 -rotate-90 text-texto-tenue" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
