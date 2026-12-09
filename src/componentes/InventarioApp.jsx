import { useCallback, useEffect, useMemo, useState } from 'react';
import { useInstalacionPWA } from '../hooks/useInstalacionPWA.js';
import { eliminarCompra, eliminarProducto, listarProductos } from '../lib/datos.js';
import { formatoFecha, formatoSoles } from '../lib/formato.js';
import { supabase } from '../lib/supabase.js';
import { LISTA_INVENTARIOS, TEMAS } from '../lib/temas.js';
import BarraNavegacion from './BarraNavegacion.jsx';
import Confirmar from './Confirmar.jsx';
import Cuenta from './Cuenta.jsx';
import { BannerError, EsqueletoLista, ListaVacia, Spinner } from './Estados.jsx';
import FormularioCompra from './FormularioCompra.jsx';
import FormularioProducto from './FormularioProducto.jsx';
import {
  IconoBuscar,
  IconoCerrar,
  IconoInventario,
  IconoMas,
} from './Iconos.jsx';
import ProductoCard from './ProductoCard.jsx';
import Resumen from './Resumen.jsx';

function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function InventarioApp({ sesion, modoTema, onCambiarTema }) {
  const [vista, setVista] = useState('inventario');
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
    window.scrollTo({ top: 0 });
  }, [vista]);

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

  function irA(clave) {
    setVista(clave);
    setExpandidoId(null);
  }

  function irAInventario(clave) {
    setInventario(clave);
    setBusqueda('');
    setVista('inventario');
    setExpandidoId(null);
  }

  function verProducto(producto) {
    setInventario(producto.inventario);
    setBusqueda(producto.nombre);
    setVista('inventario');
    setExpandidoId(producto.id);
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
    <div className="min-h-dvh bg-fondo text-texto">
      <BarraNavegacion
        vista={vista}
        onCambiar={irA}
        sesion={sesion}
        onSalir={salir}
        saliendo={saliendo}
      />

      <div className="lg:pl-[260px]">
        <main className="mx-auto w-full max-w-2xl px-4 pb-navegacion pt-4 sm:px-6 lg:max-w-3xl lg:pb-16 lg:pt-10">
          {vista === 'inventario' && (
            <div className="animar-vista space-y-4">
              <header className="flex items-end justify-between gap-3 pt-1">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-texto-suave">
                    {tema.descripcion}
                  </p>
                  <h1 className="text-[34px] font-bold leading-tight tracking-[-0.03em]">
                    Inventario
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setNuevoProducto({})}
                  className={`mb-1 hidden min-h-12 items-center gap-1.5 rounded-[12px] px-4 text-[13px] font-semibold text-white shadow-sm transition active:scale-[0.98] lg:flex ${tema.fondo}`}
                >
                  <IconoMas className="h-4 w-4" />
                  Nuevo producto
                </button>
              </header>

              <div
                className="grid grid-cols-2 gap-1 rounded-[14px] bg-relleno p-1"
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
                      className={`flex min-h-12 items-center justify-center gap-1.5 rounded-[11px] px-2 text-[12.5px] font-semibold transition ${
                        activo
                          ? 'bg-superficie text-texto shadow-sm'
                          : 'text-texto-suave active:scale-[0.99]'
                      }`}
                    >
                      <span className={`h-2 w-2 shrink-0 rounded-full ${t.punto}`} />
                      <span className="truncate">{t.nombre}</span>
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                          activo ? `${t.fondoSuave} ${t.texto}` : 'bg-superficie-3 text-texto-suave'
                        }`}
                      >
                        {cantidades[clave]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <IconoBuscar className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-texto-tenue" />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar por nombre…"
                  aria-label="Buscar producto por nombre"
                  className="min-h-12 w-full rounded-[14px] bg-relleno py-3 pl-10 pr-12 text-[14px] text-texto outline-none ring-1 ring-transparent transition placeholder:text-texto-tenue focus:ring-2 focus:ring-acento/30 [&::-webkit-search-cancel-button]:hidden"
                />
                {busquedaLimpia && (
                  <button
                    type="button"
                    onClick={() => setBusqueda('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-superficie-3 text-texto-suave transition active:scale-95"
                  >
                    <IconoCerrar className="h-3.5 w-3.5" />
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
                      className="min-h-12 shrink-0 rounded-full bg-peligro/10 px-3 text-[11px] font-semibold text-peligro"
                    >
                      Reintentar
                    </button>
                  }
                />
              )}

              {cargando ? (
                <EsqueletoLista />
              ) : filtrados.length > 0 ? (
                <div className="grid items-start gap-3 lg:grid-cols-2">
                  {filtrados.map((producto) => (
                    <ProductoCard
                      key={producto.id}
                      producto={producto}
                      expandido={expandidoId === producto.id}
                      onToggle={() => alternarProducto(producto.id)}
                      onAgregarCompra={(p) => setCompraForm({ producto: p, compra: null })}
                      onEditarCompra={(compra) => setCompraForm({ producto, compra })}
                      onEliminarCompra={(compra) => pedirEliminarCompra(producto, compra)}
                      onEliminarProducto={pedirEliminarProducto}
                    />
                  ))}
                </div>
              ) : busquedaLimpia ? (
                <ListaVacia
                  icono={IconoBuscar}
                  titulo={`Sin resultados para «${busquedaLimpia}»`}
                  texto="Prueba con otro nombre o regístralo como producto nuevo."
                  accion={
                    <button
                      type="button"
                      onClick={() => setNuevoProducto({ nombreInicial: busquedaLimpia })}
                      className={`min-h-12 rounded-[13px] px-4 text-[13px] font-semibold text-white shadow-sm transition active:scale-[0.98] ${tema.fondo}`}
                    >
                      Registrar «{busquedaLimpia}»
                    </button>
                  }
                />
              ) : (
                <ListaVacia
                  icono={IconoInventario}
                  titulo={`Aún no hay productos en ${tema.nombre}`}
                  texto="Registra tu primer producto con su compra para empezar a calcular costos y ganancias."
                  accion={
                    <button
                      type="button"
                      onClick={() => setNuevoProducto({})}
                      className={`min-h-12 rounded-[13px] px-4 text-[13px] font-semibold text-white shadow-sm transition active:scale-[0.98] ${tema.fondo}`}
                    >
                      Registrar primer producto
                    </button>
                  }
                />
              )}
            </div>
          )}

          {vista === 'resumen' && (
            <Resumen
              productos={productos}
              cargando={cargando}
              error={error}
              onReintentar={() => cargar()}
              onIrAInventario={irAInventario}
              onVerProducto={verProducto}
            />
          )}

          {vista === 'cuenta' && (
            <Cuenta
              sesion={sesion}
              onSalir={salir}
              saliendo={saliendo}
              modoTema={modoTema}
              onCambiarTema={onCambiarTema}
              puedeInstalar={puedeInstalar}
              instalar={instalar}
            />
          )}
        </main>
      </div>

      {vista === 'inventario' && expandidoId === null && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 lg:hidden">
          <div className="mx-auto flex max-w-md justify-end px-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setNuevoProducto({})}
              className={`pointer-events-auto flex h-14 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-white shadow-[0_18px_35px_-12px_rgba(0,0,0,0.5)] transition active:scale-[0.96] ${tema.fondo}`}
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
          className="animar-entrada fixed bottom-[calc(7.25rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full bg-texto px-4 py-2.5 text-center text-[12.5px] font-medium text-fondo shadow-lg lg:bottom-8"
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
