import { useState } from 'react';
import { actualizarProducto } from '../lib/datos.js';
import { TEMAS } from '../lib/temas.js';
import { validarCategoria, validarNombre } from '../lib/validacion.js';
import { Spinner } from './Estados.jsx';
import Modal from './Modal.jsx';
import SelectorCategoria from './SelectorCategoria.jsx';

export default function FormularioEditarProducto({
  producto,
  categorias = [],
  onCerrar,
  onGuardado,
}) {
  const tema = TEMAS[producto.inventario] ?? TEMAS.abarrotes;
  const [nombre, setNombre] = useState(producto.nombre);
  const [detalle, setDetalle] = useState(producto.detalle ?? '');
  const [fechaVencimiento, setFechaVencimiento] = useState(producto.fecha_vencimiento ?? '');
  const [categoriaId, setCategoriaId] = useState(producto.categoria?.id ?? '');
  const [creandoCategoria, setCreandoCategoria] = useState(false);
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [guardando, setGuardando] = useState(false);

  const categoriasInventario = categorias.filter(
    (categoria) => categoria.inventario === producto.inventario,
  );

  function seleccionarCategoria(id) {
    setCategoriaId(id);
    setCreandoCategoria(false);
    setNuevaCategoria('');
    setErrores((previos) => ({ ...previos, categoria: undefined }));
  }

  async function enviar(e) {
    e.preventDefault();
    if (guardando) return;

    const errorNombre = validarNombre(nombre);
    const errorCategoria = creandoCategoria ? validarCategoria(nuevaCategoria) : '';
    const nuevosErrores = {
      ...(errorNombre ? { nombre: errorNombre } : {}),
      ...(errorCategoria ? { categoria: errorCategoria } : {}),
    };

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    setGuardando(true);
    setErrorServidor('');
    try {
      await actualizarProducto(producto.id, {
        inventario: producto.inventario,
        nombre,
        detalle,
        fechaVencimiento,
        categoriaId: creandoCategoria ? null : categoriaId || null,
        categoriaNombre: creandoCategoria ? nuevaCategoria : null,
      });
      onGuardado('Producto actualizado.');
    } catch (error) {
      setErrorServidor(error.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal
      titulo="Editar producto"
      subtitulo={producto.nombre}
      etiqueta={tema.nombre}
      onCerrar={guardando ? () => {} : onCerrar}
    >
      <form onSubmit={enviar} className="space-y-5" noValidate>
        <div>
          <label htmlFor="editar-nombre" className="etiqueta-campo">
            Nombre
          </label>
          <input
            id="editar-nombre"
            type="text"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              setErrores((previos) => ({ ...previos, nombre: undefined }));
            }}
            autoComplete="off"
            maxLength={120}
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
          idPrefijo="editar"
        />

        <div>
          <label htmlFor="editar-detalle" className="etiqueta-campo">
            Detalle <span className="font-normal text-texto-tenue">(opcional)</span>
          </label>
          <textarea
            id="editar-detalle"
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            rows={2}
            maxLength={300}
            placeholder="Marca, tamaño, presentación…"
            className="campo mt-1.5 resize-none"
          />
        </div>

        <div className="relative">
          <label htmlFor="editar-fecha-vencimiento" className="etiqueta-campo">
            Vencimiento <span className="font-normal text-texto-tenue">(opcional)</span>
          </label>
          <span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[13px] font-medium text-texto-tenue">
            📅
          </span>
          <input
            id="editar-fecha-vencimiento"
            type="date"
            value={fechaVencimiento}
            onChange={(e) => setFechaVencimiento(e.target.value)}
            placeholder="Fecha de vencimiento"
            className="campo mt-1.5 pl-10"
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
            {guardando ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
