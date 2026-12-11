import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useEnLinea } from '../hooks/useEnLinea.js';
import { useInstalacionPWA } from '../hooks/useInstalacionPWA.js';
import {
  crearCategoria,
  eliminarCategoria,
  eliminarCompra,
  eliminarProducto,
  listarCategorias,
  listarProductos,
  renombrarCategoria,
} from '../lib/datos.js';
import { formatoFecha, formatoSoles } from '../lib/formato.js';
import { supabase } from '../lib/supabase.js';
import { LISTA_INVENTARIOS, TEMAS } from '../lib/temas.js';
import BarraNavegacion from './BarraNavegacion.jsx';
import Confirmar from './Confirmar.jsx';
import Cuenta from './Cuenta.jsx';
import { BannerError, BannerSinConexion, EsqueletoLista, ListaVacia, Spinner } from './Estados.jsx';
import FormularioCompra from './FormularioCompra.jsx';
import FormularioEditarProducto from './FormularioEditarProducto.jsx';
import FormularioProducto from './FormularioProducto.jsx';
import {
  IconoBuscar,
  IconoCerrar,
  IconoEtiqueta,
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

function ChipCategoria({ activo, tema, cantidad, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition active:scale-[0.98] ${
        activo ? `${tema.fondo} text-white shadow-sm` : 'bg-relleno text-texto-suave'
      }`}
    >
      <span className="max-w-[10rem] truncate">{children}</span>
      <span
        className={`tnum rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
          activo ? 'bg-white/20 text-white' : 'bg-superficie text-texto-suave'
        }`}
      >
        {cantidad}
      </span>
    </button>
  );
}

export default function InventarioApp({ sesion, modoTema, onCambiarTema }) {
  const [vista, setVista] = useState('inventario');
  const [inventario, setInventario] = useState('abarrotes');
  const [busqueda, setBusqueda] = useState('');
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [expandidoId, setExpandidoId] = useState(null);
  const [nuevoProducto, setNuevoProducto] = useState(null);
  const [editandoProducto, setEditandoProducto] = useState(null);
  const [compraForm, setCompraForm] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');
  const [toast, setToast] = useState('');
  const [saliendo, setSaliendo] = useState(false);
  const { puedeInstalar, instalar } = useInstalacionPWA();
  const enLinea = useEnLinea();

  const tema = TEMAS[inventario];

  const cargar = useCallback(async (silencioso = false) => {
    if (!silencioso) setCargando(true);
    setError('');
    try {
      const [datos, listaCategorias] = await Promise.all([
        listarProductos(),
        listarCategorias(),
      ]);
      setProductos(datos);
      setCategorias(listaCategorias ?? []);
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
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [vista]);

  useEffect(() => {
    if (!toast) return undefined;
    const temporizador = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(temporizador);
  }, [toast]);

  // Una entrada de historial por capa abierta (modal, pestaña o producto
  // expandido) para que el botón atrás del celular regrese dentro de la app
  // en vez de cerrar la página.
  const capa = useMemo(() => {
    if (confirmacion) return 'confirmacion';
    if (compraForm) return 'compra';
    if (editandoProducto) return 'editar-producto';
    if (nuevoProducto) return 'nuevo-producto';
    if (vista !== 'inventario') return `vista-${vista}`;
    if (expandidoId !== null) return 'expandido';
    return null;
  }, [confirmacion, compraForm, editandoProducto, nuevoProducto, vista, expandidoId]);

  const capaRef = useRef(false);

  const cerrarCapa = useCallback(() => {
    if (confirmacion) {
      setConfirmacion(null);
      setErrorEliminar('');
    } else if (compraForm) {
      setCompraForm(null);
    } else if (editandoProducto) {
      setEditandoProducto(null);
    } else if (nuevoProducto) {
      setNuevoProducto(null);
    } else if (vista !== 'inventario') {
      setVista('inventario');
      setExpandidoId(null);
    } else if (expandidoId !== null) {
      setExpandidoId(null);
    }
  }, [confirmacion, compraForm, editandoProducto, nuevoProducto, vista, expandidoId]);

  useEffect(() => {
    if (capa && !capaRef.current) {
      window.history.pushState({ appInventario: true }, '');
      capaRef.current = true;
    } else if (!capa && capaRef.current) {
      capaRef.current = false;
      window.history.back();
    }
  }, [capa]);

  useEffect(() => {
    function alVolver() {
      if (!capaRef.current) return;
      capaRef.current = false;
      cerrarCapa();
    }

    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, [cerrarCapa]);

  const cantidades = useMemo(
    () => ({
      abarrotes: productos.filter((p) => p.inventario === 'abarrotes').length,
      descartables: productos.filter((p) => p.inventario === 'descartables').length,
    }),
    [productos],
  );

  const categoriasInventario = useMemo(
    () =>
      categorias
        .filter((categoria) => categoria.inventario === inventario)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })),
    [categorias, inventario],
  );

  const conteoPorCategoria = useMemo(() => {
    const conteo = new Map();
    for (const producto of productos) {
      if (producto.inventario !== inventario) continue;
      const clave = producto.categoria?.id ?? 'sin';
      conteo.set(clave, (conteo.get(clave) ?? 0) + 1);
    }
    return conteo;
  }, [productos, inventario]);

  const filtrados = useMemo(() => {
    const texto = normalizar(busqueda);
    return productos
      .filter((p) => p.inventario === inventario)
      .filter((p) => {
        if (categoriaFiltro === 'todas') return true;
        if (categoriaFiltro === 'sin') return !p.categoria;
        return p.categoria?.id === categoriaFiltro;
      })
      .filter((p) => {
        if (!texto) return true;
        const enNombre = normalizar(p.nombre).includes(texto);
        const enCategoria = normalizar(p.categoria?.nombre).includes(texto);
        return enNombre || enCategoria;
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
  }, [productos, inventario, busqueda, categoriaFiltro]);

  const grupos = useMemo(() => {
    if (categoriaFiltro !== 'todas') return null;

    const mapa = new Map();
    for (const producto of filtrados) {
      const clave = producto.categoria?.id ?? 'sin';
      if (!mapa.has(clave)) mapa.set(clave, []);
      mapa.get(clave).push(producto);
    }

    const lista = [];
    for (const categoria of categoriasInventario) {
      if (!mapa.has(categoria.id)) continue;
      lista.push({ id: categoria.id, nombre: categoria.nombre, productos: mapa.get(categoria.id) });
      mapa.delete(categoria.id);
    }
    for (const [clave, productosGrupo] of mapa) {
      if (clave === 'sin') continue;
      lista.push({
        id: clave,
        nombre: productosGrupo[0]?.categoria?.nombre ?? 'Categoría',
        productos: productosGrupo,
      });
    }
    if (mapa.has('sin')) {
      lista.push({ id: 'sin', nombre: 'Sin categoría', productos: mapa.get('sin') });
    }
    return lista;
  }, [filtrados, categoriaFiltro, categoriasInventario]);

  function cambiarInventario(clave) {
    setInventario(clave);
    setCategoriaFiltro('todas');
    setExpandidoId(null);
  }

  function alternarProducto(id) {
    setExpandidoId((actual) => (actual === id ? null : id));
  }

  function irA(clave) {
    setVista(clave);
    setExpandidoId(null);
  }

  function irAInventario(clave, categoriaId = 'todas') {
    setInventario(clave);
    setCategoriaFiltro(categoriaId);
    setBusqueda('');
    setVista('inventario');
    setExpandidoId(null);
  }

  function irACategoria(clave, categoriaId = 'todas') {
    irAInventario(clave, categoriaId);
  }

  function verProducto(producto) {
    setInventario(producto.inventario);
    setCategoriaFiltro('todas');
    setBusqueda(producto.nombre);
    setVista('inventario');
    setExpandidoId(producto.id);
  }

  function abrirNuevo(extra = {}) {
    const categoriaId =
      extra.categoriaId ??
      (categoriaFiltro !== 'todas' && categoriaFiltro !== 'sin' ? categoriaFiltro : '');
    setNuevoProducto({ ...extra, categoriaId });
  }

  async function alGuardar(mensaje) {
    setNuevoProducto(null);
    setEditandoProducto(null);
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

  function pedirEliminarCategoria(categoria, cantidad) {
    setErrorEliminar('');
    setConfirmacion({ tipo: 'categoria', categoria, cantidad });
  }

  async function crearCategoriaEn(inventario, nombre) {
    await crearCategoria(inventario, nombre);
    await cargar(true);
    setToast('Categoría creada.');
  }

  async function renombrarCategoriaEn(categoriaId, nombre) {
    await renombrarCategoria(categoriaId, nombre);
    await cargar(true);
    setToast('Categoría actualizada.');
  }

  async function ejecutarEliminacion() {
    if (!confirmacion || eliminando) return;
    setEliminando(true);
    setErrorEliminar('');
    try {
      if (confirmacion.tipo === 'producto') {
        await eliminarProducto(confirmacion.producto.id);
        if (expandidoId === confirmacion.producto.id) setExpandidoId(null);
      } else if (confirmacion.tipo === 'categoria') {
        await eliminarCategoria(confirmacion.categoria.id);
        if (categoriaFiltro === confirmacion.categoria.id) setCategoriaFiltro('todas');
      } else {
        await eliminarCompra(confirmacion.compra.id);
      }
      const mensaje =
        confirmacion.tipo === 'producto'
          ? 'Producto eliminado.'
          : confirmacion.tipo === 'categoria'
            ? 'Categoría eliminada.'
            : 'Compra eliminada.';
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

  function tarjetaProducto(producto) {
    return (
      <ProductoCard
        key={producto.id}
        producto={producto}
        expandido={expandidoId === producto.id}
        onToggle={() => alternarProducto(producto.id)}
        onAgregarCompra={(p) => setCompraForm({ producto: p, compra: null })}
        onEditarCompra={(compra) => setCompraForm({ producto, compra })}
        onEliminarCompra={(compra) => pedirEliminarCompra(producto, compra)}
        onEditarProducto={setEditandoProducto}
        onEliminarProducto={pedirEliminarProducto}
      />
    );
  }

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
          {!enLinea && (
            <div className="mb-4">
              <BannerSinConexion />
            </div>
          )}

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
                  onClick={() => abrirNuevo()}
                  className="mb-1 hidden min-h-12 items-center gap-1.5 rounded-[12px] bg-acento-boton px-4 text-[13px] font-semibold text-white shadow-sm transition active:scale-[0.98] lg:flex"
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
                      className={`flex min-h-12 items-center justify-center gap-1.5 rounded-[10px] px-2 text-[13px] font-semibold transition ${
                        activo
                          ? 'bg-superficie text-texto shadow-sm'
                          : 'text-texto-suave active:scale-[0.99]'
                      }`}
                    >
                      <span className={`h-2 w-2 shrink-0 rounded-full ${t.punto}`} />
                      <span className="truncate">{t.nombre}</span>
                      <span
                        className={`tnum shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                          activo ? `${t.fondoSuave} ${t.texto}` : 'bg-superficie-3 text-texto-suave'
                        }`}
                      >
                        {cantidades[clave]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {categoriasInventario.length > 0 && (
                <div
                  className="sin-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
                  role="group"
                  aria-label="Filtrar por categoría"
                >
                  <ChipCategoria
                    activo={categoriaFiltro === 'todas'}
                    tema={tema}
                    cantidad={cantidades[inventario]}
                    onClick={() => setCategoriaFiltro('todas')}
                  >
                    Todas
                  </ChipCategoria>
                  {categoriasInventario.map((categoria) => (
                    <ChipCategoria
                      key={categoria.id}
                      activo={categoriaFiltro === categoria.id}
                      tema={tema}
                      cantidad={conteoPorCategoria.get(categoria.id) ?? 0}
                      onClick={() => setCategoriaFiltro(categoria.id)}
                    >
                      {categoria.nombre}
                    </ChipCategoria>
                  ))}
                  {conteoPorCategoria.get('sin') > 0 && (
                    <ChipCategoria
                      activo={categoriaFiltro === 'sin'}
                      tema={tema}
                      cantidad={conteoPorCategoria.get('sin')}
                      onClick={() => setCategoriaFiltro('sin')}
                    >
                      Sin categoría
                    </ChipCategoria>
                  )}
                </div>
              )}

              <div className="relative">
                <IconoBuscar className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-texto-tenue" />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar producto o categoría…"
                  aria-label="Buscar producto por nombre o categoría"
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
                grupos ? (
                  <div className="space-y-5">
                    {grupos.map((grupo) => (
                      <section key={grupo.id} className="space-y-2.5">
                        <div className="flex items-center gap-2 px-1">
                          <IconoEtiqueta className="h-3.5 w-3.5 text-texto-tenue" />
                          <h2 className="truncate text-[12px] font-semibold uppercase tracking-[0.02em] text-texto-suave">
                            {grupo.nombre}
                          </h2>
                          <span className="tnum rounded-full bg-relleno px-1.5 py-0.5 text-[11px] font-semibold text-texto-suave">
                            {grupo.productos.length}
                          </span>
                        </div>
                        <div className="grid items-start gap-3 lg:grid-cols-2">
                          {grupo.productos.map(tarjetaProducto)}
                        </div>
                      </section>
                    ))}
                  </div>
                ) : (
                  <div className="grid items-start gap-3 lg:grid-cols-2">
                    {filtrados.map(tarjetaProducto)}
                  </div>
                )
              ) : busquedaLimpia ? (
                <ListaVacia
                  icono={IconoBuscar}
                  titulo={`Sin resultados para «${busquedaLimpia}»`}
                  texto="Prueba con otro nombre o regístralo como producto nuevo."
                  accion={
                    <button
                      type="button"
                      onClick={() =>
                        abrirNuevo({
                          nombreInicial: busquedaLimpia,
                          categoriaId: categoriaFiltro === 'sin' ? '' : undefined,
                        })
                      }
                      className="min-h-12 rounded-[13px] bg-acento-boton px-4 text-[13px] font-semibold text-white shadow-sm transition active:scale-[0.98]"
                    >
                      Registrar «{busquedaLimpia}»
                    </button>
                  }
                />
              ) : categoriaFiltro !== 'todas' ? (
                <ListaVacia
                  icono={IconoEtiqueta}
                  titulo="Sin productos en esta categoría"
                  texto="Registra un producto nuevo y asígnalo a esta categoría."
                  accion={
                    <button
                      type="button"
                      onClick={() => abrirNuevo()}
                      className="min-h-12 rounded-[13px] bg-acento-boton px-4 text-[13px] font-semibold text-white shadow-sm transition active:scale-[0.98]"
                    >
                      Registrar producto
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
                      onClick={() => abrirNuevo()}
                      className="min-h-12 rounded-[13px] bg-acento-boton px-4 text-[13px] font-semibold text-white shadow-sm transition active:scale-[0.98]"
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
              categorias={categorias}
              cargando={cargando}
              error={error}
              onReintentar={() => cargar()}
              onIrAInventario={irAInventario}
              onVerCategoria={irACategoria}
              onVerProducto={verProducto}
              onCrearCategoria={crearCategoriaEn}
              onRenombrarCategoria={renombrarCategoriaEn}
              onEliminarCategoria={pedirEliminarCategoria}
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
              onClick={() => abrirNuevo()}
              className="pointer-events-auto flex h-14 items-center gap-2 rounded-full bg-acento-boton px-5 text-[15px] font-semibold text-white shadow-[0_18px_35px_-12px_rgba(0,0,0,0.5)] transition active:scale-[0.96]"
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
          className="animar-entrada fixed bottom-[calc(9.75rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full bg-texto px-4 py-2.5 text-center text-[13px] font-medium text-fondo shadow-lg lg:bottom-8"
        >
          {toast}
        </div>
      )}

      {nuevoProducto && (
        <FormularioProducto
          inventarioInicial={inventario}
          nombreInicial={nuevoProducto.nombreInicial ?? ''}
          categoriaInicialId={nuevoProducto.categoriaId ?? ''}
          categorias={categorias}
          onCerrar={() => setNuevoProducto(null)}
          onGuardado={alGuardar}
        />
      )}

      {editandoProducto && (
        <FormularioEditarProducto
          producto={editandoProducto}
          categorias={categorias}
          onCerrar={() => setEditandoProducto(null)}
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
          titulo={
            confirmacion.tipo === 'producto'
              ? 'Eliminar producto'
              : confirmacion.tipo === 'categoria'
                ? 'Eliminar categoría'
                : 'Eliminar compra'
          }
          mensaje={
            confirmacion.tipo === 'producto'
              ? 'Se eliminará el producto y todo su historial de compras. Esta acción no se puede deshacer.'
              : confirmacion.tipo === 'categoria'
                ? 'Se eliminará la categoría. Los productos asignados quedarán sin categoría.'
                : 'Se eliminará esta compra del historial. Esta acción no se puede deshacer.'
          }
          detalle={
            confirmacion.tipo === 'producto'
              ? `${confirmacion.producto.nombre} · ${confirmacion.producto.compras.length} compra(s)`
              : confirmacion.tipo === 'categoria'
                ? `${confirmacion.categoria.nombre} · ${
                    confirmacion.cantidad > 0
                      ? `${confirmacion.cantidad} producto${
                          confirmacion.cantidad === 1 ? '' : 's'
                        } ${confirmacion.cantidad === 1 ? 'quedará' : 'quedarán'} sin categoría`
                      : 'Sin productos asignados'
                  }`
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
