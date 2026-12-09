import { useState } from 'react';
import { crearProductoConCompra } from '../lib/datos.js';
import { hoyISO } from '../lib/formato.js';
import { LISTA_INVENTARIOS, TEMAS } from '../lib/temas.js';
import {
  compraDesdeFormulario,
  validarCategoria,
  validarCompra,
  validarNombre,
} from '../lib/validacion.js';
import CamposCompra from './CamposCompra.jsx';
import { Spinner } from './Estados.jsx';
import Modal from './Modal.jsx';
import SelectorCategoria from './SelectorCategoria.jsx';

export default function FormularioProducto({
  inventarioInicial,
  nombreInicial = '',
  categoriaInicialId = '',
  categorias = [],
  onCerrar,
  onGuardado,
}) {
  const [inventario, setInventario] = useState(inventarioInicial ?? 'abarrotes');
  const [nombre, setNombre] = useState(nombreInicial);
  const [detalle, setDetalle] = useState('');
  const [categoriaId, setCategoriaId] = useState(categoriaInicialId);
  const [creandoCategoria, setCreandoCategoria] = useState(false);
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [valores, setValores] = useState({
    fecha: hoyISO(),
    unidades_por_pack: '',
    precio_pack: '',
    venta_unidad: '',
    venta_pack: '',
  });
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [guardando, setGuardando] = useState(false);

  const tema = TEMAS[inventario] ?? TEMAS.abarrotes;
  const categoriasInventario = categorias.filter((c) => c.inventario === inventario);

  function cambiarValor(campo, valor) {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    setErrores((previos) => ({ ...previos, [campo]: undefined }));
  }

  function cambiarInventario(clave) {
    setInventario(clave);
    setCategoriaId('');
    setCreandoCategoria(false);
    setNuevaCategoria('');
    setErrores((previos) => ({ ...previos, categoria: undefined }));
  }

  function seleccionarCategoria(id) {
    setCategoriaId(id);
    setCreandoCategoria(false);
    setNuevaCategoria('');
    setErrores((previos) => ({ ...previos, categoria: undefined }));
  }

  async function enviar(e) {
    e.preventDefault();
    if (guardando) return;

    const erroresNombre = validarNombre(nombre);
    const erroresCompra = validarCompra(valores);
    const errorCategoria = creandoCategoria ? validarCategoria(nuevaCategoria) : '';
    const nuevosErrores = {
      ...erroresCompra,
      ...(erroresNombre ? { nombre: erroresNombre } : {}),
      ...(errorCategoria ? { categoria: errorCategoria } : {}),
    };

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    setGuardando(true);
    setErrorServidor('');
    try {
      await crearProductoConCompra({
        inventario,
        nombre,
        detalle,
        fechaVencimiento,
        categoriaId: creandoCategoria ? null : categoriaId || null,
        categoriaNombre: creandoCategoria ? nuevaCategoria : null,
        compra: compraDesdeFormulario(valores),
      });
      onGuardado('Producto registrado con su primera compra.');
    } catch (error) {
      setErrorServidor(error.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal
      titulo="Nuevo producto"
      subtitulo="Registra el producto y su primera compra."
      etiqueta="Inventario"
      onCerrar={guardando ? () => {} : onCerrar}
    >
      <form onSubmit={enviar} className="space-y-5" noValidate>
        <div>
          <span className="etiqueta-campo">Inventario</span>
          <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Inventario">
            {LISTA_INVENTARIOS.map((clave) => {
              const t = TEMAS[clave];
              const activo = inventario === clave;
              return (
                <button
                  key={clave}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => cambiarInventario(clave)}
                  className={`flex min-h-12 items-center justify-center gap-2 rounded-[14px] px-2 text-[13px] font-semibold transition active:scale-[0.99] ${
                    activo
                      ? `${t.fondo} text-white shadow-sm`
                      : 'bg-superficie-2 text-texto-suave'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${activo ? 'bg-white/80' : t.punto}`} />
                  {t.nombre}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="producto-nombre" className="etiqueta-campo">
            Nombre
          </label>
          <input
            id="producto-nombre"
            type="text"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              setErrores((previos) => ({ ...previos, nombre: undefined }));
            }}
            autoComplete="off"
            placeholder="Ej. Servilletas Elite Verde"
            className={`campo mt-1.5 ${errores.nombre ? 'campo-error' : ''}`}
          />
          {errores.nombre && (
            <p className="mt-1.5 text-[12px] font-medium text-peligro">{errores.nombre}</p>
          )}
        </div>

        <SelectorCategoria
          categorias={categoriasInventario}
          tema={tema}
          categoriaId={categoriaId}
          onSeleccionar={seleccionarCategoria}
          creando={creandoCategoria}
          onCrear={() => {
            setCreandoCategoria(true);
            setCategoriaId('');
            setErrores((previos) => ({ ...previos, categoria: undefined }));
          }}
          nuevaCategoria={nuevaCategoria}
          onCambiarNueva={(valor) => {
            setNuevaCategoria(valor);
            setErrores((previos) => ({ ...previos, categoria: undefined }));
          }}
          error={errores.categoria}
          idPrefijo="nuevo"
        />

        <div>
          <label htmlFor="producto-detalle" className="etiqueta-campo">
            Detalle <span className="font-normal text-texto-tenue">(opcional)</span>
          </label>
          <textarea
            id="producto-detalle"
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            rows={2}
            maxLength={300}
            placeholder="Marca, tamaño, presentación…"
            className="campo mt-1.5 resize-none"
          />
        </div>

        <div className="border-t border-separador pt-5">
          <h3 className="mb-3 text-[13px] font-semibold text-texto">Vencimiento (opcional)</h3>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[13px] font-medium text-texto-tenue">
              📅
            </span>
            <input
              id="producto-fecha-vencimiento"
              type="date"
              value={fechaVencimiento}
              onChange={(e) => setFechaVencimiento(e.target.value)}
              placeholder="Fecha de vencimiento"
              className="campo mt-1.5 pl-10"
            />
            <p className="mt-1 text-[11px] leading-relaxed text-texto-tenue">
              Fecha límite de consumo o uso del producto. Opcional.
            </p>
          </div>
          <CamposCompra
            valores={valores}
            onCambio={cambiarValor}
            errores={errores}
            idPrefijo="nuevo"
          />
        </div>

        {errorServidor && (
          <p role="alert" className="rounded-[14px] bg-peligro-suave p-3 text-[13px] text-peligro">
            {errorServidor}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="min-h-[50px] rounded-[14px] bg-superficie-2 px-4 text-[14px] font-semibold text-texto transition active:scale-[0.99] disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className={`flex min-h-[50px] items-center justify-center gap-2 rounded-[14px] px-4 text-[14px] font-semibold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-60 ${tema.fondo}`}
          >
            {guardando ? <Spinner className="h-4 w-4" /> : null}
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
