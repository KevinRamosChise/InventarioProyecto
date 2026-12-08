import { useCallback, useEffect, useMemo, useState } from 'react';
import { useInstalacionPWA } from '../hooks/useInstalacionPWA.js';
import { eliminarCompra, eliminarProducto, listarProductos } from '../lib/datos.js';
import { formatoFecha, formatoSoles } from '../lib/formato.js';
import { supabase } from '../lib/supabase.js';
import { LISTA_INVENTARIOS, TEMAS } from '../lib/temas.js';
import Confirmar from './Confirmar.jsx';
import { BannerError, EsqueletoLista, ListaVacia, Spinner } from './Estados.jsx';
import FormularioCompra from './FormularioCompra.jsx';
import FormularioProducto from './FormularioProducto.jsx';
import {
  IconoBolsa,
  IconoBuscar,
  IconoCerrar,
  IconoDescargar,
  IconoMas,
  IconoSalir,
} from './Iconos.jsx';
import ProductoCard from './ProductoCard.jsx';

function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function InventarioApp({ sesion }) {
  const [inventario, setInventario] = useState('abarrotes');
  const [busqueda, setBusqueda] = useState('');
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [expandidoId, setExpandidoId] = useState(null);
  const [nuevoProducto, setNuevoProducto] = useState(null);
  const [compraForm, setCompraForm] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');
  const [toast, setToast] = useState('');
  const [saliendo, setSaliendo] = useState(false);
  const { puedeInstalar, instalar } = useInstalacionPWA();

  const tema = TEMAS[inventario];

  const cargar = useCallback(async (silencioso = false) => {
    if (!silencioso) setCargando(true);
    setError('');
    try {
      const datos = await listarProductos();
      setProductos(datos);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    if (!toast) return undefined;
    const temporizador = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(temporizador);
  }, [toast]);

  const cantidades = useMemo(
    () => ({
      abarrotes: productos.filter((p) => p.inventario === 'abarrotes').length,
      descartables: productos.filter((p) => p.inventario === 'descartables').length,
    }),
    [productos],
  );

  const filtrados = useMemo(() => {
    const texto = normalizar(busqueda);
    return productos
      .filter((p) => p.inventario === inventario)
      .filter((p) => !texto || normalizar(p.nombre).includes(texto))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
  }, [productos, inventario, busqueda]);

  function cambiarInventario(clave) {
    setInventario(clave);
    setExpandidoId(null);
  }

  function alternarProducto(id) {
    setExpandidoId((actual) => (actual === id ? null : id));
  }

  async function alGuardar(mensaje) {
    setNuevoProducto(null);
    setCompraForm(null);
    setToast(mensaje);
    await cargar(true);
  }

  function pedirEliminarProducto(producto) {
    setErrorEliminar('');
    setConfirmacion({ tipo: 'producto', producto });
  }

  function pedirEliminarCompra(producto, compra) {
    setErrorEliminar('');
    setConfirmacion({ tipo: 'compra', producto, compra });
  }

  async function ejecutarEliminacion() {
    if (!confirmacion || eliminando) return;
    setEliminando(true);
    setErrorEliminar('');
    try {
      if (confirmacion.tipo === 'producto') {
        await eliminarProducto(confirmacion.producto.id);
        if (expandidoId === confirmacion.producto.id) setExpandidoId(null);
      } else {
        await eliminarCompra(confirmacion.compra.id);
      }
      const mensaje =
        confirmacion.tipo === 'producto' ? 'Producto eliminado.' : 'Compra eliminada.';
      setConfirmacion(null);
      setToast(mensaje);
      await cargar(true);
    } catch (e) {
      setErrorEliminar(e.message);
    } finally {
      setEliminando(false);
    }
  }

  async function salir() {
    if (saliendo) return;
    setSaliendo(true);
    const { error: errorSalida } = await supabase.auth.signOut();
    if (errorSalida) {
      setError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
      setSaliendo(false);
    }
  }

  const busquedaLimpia = busqueda.trim();

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-2">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${tema.fondo}`}
          >
            <IconoBolsa className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-bold leading-tight text-slate-900">Inventario</h1>
            <p className="truncate text-[11px] text-slate-500">{sesion.user.email}</p>
          </div>
          <button
            type="button"
            onClick={salir}
            disabled={saliendo}
            className="flex min-h-12 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 active:bg-slate-50 disabled:opacity-50"
          >
            {saliendo ? <Spinner className="h-4 w-4" /> : <IconoSalir className="h-4 w-4" />}
            Salir
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md space-y-3 px-4 pb-32 pt-4">
        {puedeInstalar && (
          <button
            type="button"
            onClick={instalar}
            className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-3 py-2 text-left shadow-sm active:bg-slate-50"
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tema.iconoSuave}`}
            >
              <IconoDescargar className="h-5 w-5" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold text-slate-800">
                Instalar en tu celular
              </span>
              <span className="block text-xs text-slate-500">Úsala como app desde Android</span>
            </span>
          </button>
        )}

        <div
          className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 p-1.5"
          role="tablist"
          aria-label="Inventarios"
        >
          {LISTA_INVENTARIOS.map((clave) => {
            const t = TEMAS[clave];
            const activo = inventario === clave;
            return (
              <button
                key={clave}
                type="button"
                role="tab"
                aria-selected={activo}
                onClick={() => cambiarInventario(clave)}
                className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition ${
                  activo
                    ? `bg-white shadow-sm ring-1 ring-slate-200 ${t.texto}`
                    : 'text-slate-500 active:bg-slate-200/60'
                }`}
              >
                <span className="truncate">{t.nombre}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    activo ? t.fondoSuave : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {cantidades[clave]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <IconoBuscar className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre…"
            aria-label="Buscar producto por nombre"
            className="min-h-12 w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-12 text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 [&::-webkit-search-cancel-button]:hidden"
          />
          {busquedaLimpia && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center rounded-2xl text-slate-400 hover:text-slate-700"
            >
              <IconoCerrar className="h-5 w-5" />
            </button>
          )}
        </div>

        {error && (
          <BannerError
            mensaje={error}
            onCerrar={() => setError('')}
            accion={
              <button
                type="button"
                onClick={() => cargar()}
                className="min-h-12 shrink-0 rounded-lg border border-red-300 bg-white px-3 text-xs font-semibold text-red-700"
              >
                Reintentar
              </button>
            }
          />
        )}

        {cargando ? (
          <EsqueletoLista />
        ) : filtrados.length > 0 ? (
          <div className="space-y-3">
            {filtrados.map((producto) => (
              <ProductoCard
                key={producto.id}
                producto={producto}
                expandido={expandidoId === producto.id}
                onToggle={() => alternarProducto(producto.id)}
                onAgregarCompra={(p) => setCompraForm({ producto: p, compra: null })}
                onEditarCompra={(compra) =>
                  setCompraForm({ producto, compra })
                }
                onEliminarCompra={(compra) => pedirEliminarCompra(producto, compra)}
                onEliminarProducto={pedirEliminarProducto}
              />
            ))}
          </div>
        ) : busquedaLimpia ? (
          <ListaVacia
            titulo={`Sin resultados para «${busquedaLimpia}»`}
            texto="Prueba con otro nombre o regístralo como producto nuevo."
            accion={
              <button
                type="button"
                onClick={() => setNuevoProducto({ nombreInicial: busquedaLimpia })}
                className={`min-h-12 rounded-xl px-4 text-sm font-semibold text-white shadow ${tema.fondo}`}
              >
                Registrar «{busquedaLimpia}»
              </button>
            }
          />
        ) : (
          <ListaVacia
            titulo={`Aún no hay productos en ${tema.nombre}`}
            texto="Registra tu primer producto con su compra para empezar a calcular costos y ganancias."
            accion={
              <button
                type="button"
                onClick={() => setNuevoProducto({})}
                className={`min-h-12 rounded-xl px-4 text-sm font-semibold text-white shadow ${tema.fondo}`}
              >
                Registrar primer producto
              </button>
            }
          />
        )}

        <p className="pt-2 text-center text-[11px] leading-relaxed text-slate-400">
          Datos guardados en Supabase · Montos en soles (S/)
        </p>
      </main>

      {expandidoId === null && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
          <div className="mx-auto flex max-w-md justify-end px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setNuevoProducto({})}
              className={`pointer-events-auto flex h-14 items-center gap-2 rounded-full px-5 text-sm font-bold text-white shadow-xl active:scale-[0.98] ${tema.fondo}`}
            >
              <IconoMas className="h-5 w-5" />
              Nuevo
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2.5 text-center text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      {nuevoProducto && (
        <FormularioProducto
          inventarioInicial={inventario}
          nombreInicial={nuevoProducto.nombreInicial ?? ''}
          onCerrar={() => setNuevoProducto(null)}
          onGuardado={alGuardar}
        />
      )}

      {compraForm && (
        <FormularioCompra
          producto={compraForm.producto}
          compra={compraForm.compra}
          onCerrar={() => setCompraForm(null)}
          onGuardado={alGuardar}
        />
      )}

      {confirmacion && (
        <Confirmar
          titulo={confirmacion.tipo === 'producto' ? 'Eliminar producto' : 'Eliminar compra'}
          mensaje={
            confirmacion.tipo === 'producto'
              ? 'Se eliminará el producto y todo su historial de compras. Esta acción no se puede deshacer.'
              : 'Se eliminará esta compra del historial. Esta acción no se puede deshacer.'
          }
          detalle={
            confirmacion.tipo === 'producto'
              ? `${confirmacion.producto.nombre} · ${confirmacion.producto.compras.length} compra(s)`
              : `${formatoFecha(confirmacion.compra.fecha)} · pack de ${
                  confirmacion.compra.unidades_por_pack
                } unid. a ${formatoSoles(confirmacion.compra.precio_pack)}`
          }
          onConfirmar={ejecutarEliminacion}
          onCerrar={() => {
            setConfirmacion(null);
            setErrorEliminar('');
          }}
          cargando={eliminando}
          error={errorEliminar}
        />
      )}
    </div>
  );
}
