import { useMemo, useState } from 'react';
import { LISTA_INVENTARIOS, TEMAS } from '../lib/temas.js';
import { validarCategoria } from '../lib/validacion.js';
import { Spinner } from './Estados.jsx';
import {
  IconoCerrar,
  IconoChevron,
  IconoEditar,
  IconoEliminar,
  IconoEtiqueta,
  IconoMas,
} from './Iconos.jsx';

function EditorFila({ editor, tema, error, guardando, onCambiar, onGuardar, onCancelar }) {
  return (
    <li className="px-4 py-2">
      <form onSubmit={onGuardar} className="space-y-1.5" noValidate>
        <div className="flex items-center gap-2">
          <input
            autoFocus
            value={editor.nombre}
            onChange={(e) => onCambiar(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onCancelar();
            }}
            maxLength={60}
            autoComplete="off"
            aria-label={
              editor.modo === 'nueva' ? 'Nombre de la nueva categoría' : 'Nuevo nombre de la categoría'
            }
            className={`campo ${error ? 'campo-error' : ''}`}
          />
          <button
            type="submit"
            disabled={guardando}
            className={`flex min-h-12 shrink-0 items-center gap-1.5 rounded-[12px] px-3.5 text-[12.5px] font-semibold text-white shadow-sm transition active:scale-[0.97] disabled:opacity-60 ${tema.fondo}`}
          >
            {guardando ? <Spinner className="h-4 w-4" /> : null}
            Guardar
          </button>
          <button
            type="button"
            onClick={onCancelar}
            disabled={guardando}
            aria-label="Cancelar"
            className="flex h-12 w-9 shrink-0 items-center justify-center rounded-[12px] text-texto-suave transition active:scale-95 active:bg-relleno disabled:opacity-50"
          >
            <IconoCerrar className="h-4 w-4" />
          </button>
        </div>
        {error && (
          <p role="alert" className="text-[11.5px] font-medium text-peligro">
            {error}
          </p>
        )}
      </form>
    </li>
  );
}

export default function CategoriasResumen({
  categorias = [],
  productos = [],
  onVerCategoria,
  onCrear,
  onRenombrar,
  onEliminar,
}) {
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const { grupos, conteo } = useMemo(() => {
    const cantidades = new Map();
    const sinCategoria = { abarrotes: 0, descartables: 0 };

    for (const producto of productos) {
      if (producto.categoria?.id) {
        cantidades.set(producto.categoria.id, (cantidades.get(producto.categoria.id) ?? 0) + 1);
      } else if (sinCategoria[producto.inventario] !== undefined) {
        sinCategoria[producto.inventario] += 1;
      }
    }

    const lista = LISTA_INVENTARIOS.map((clave) => ({
      clave,
      tema: TEMAS[clave],
      categorias: categorias
        .filter((categoria) => categoria.inventario === clave)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })),
      sinCategoria: sinCategoria[clave] ?? 0,
    }));

    return { grupos: lista, conteo: cantidades };
  }, [categorias, productos]);

  function abrirNueva(inventario) {
    setError('');
    setEditor({ modo: 'nueva', inventario, nombre: '' });
  }

  function abrirRenombrar(inventario, categoria) {
    setError('');
    setEditor({
      modo: 'renombrar',
      inventario,
      categoriaId: categoria.id,
      nombre: categoria.nombre,
    });
  }

  function cancelar() {
    if (guardando) return;
    setEditor(null);
    setError('');
  }

  async function guardar(e) {
    e.preventDefault();
    if (!editor || guardando) return;

    const errorNombre = validarCategoria(editor.nombre);
    if (errorNombre) {
      setError(errorNombre);
      return;
    }

    setGuardando(true);
    setError('');
    try {
      if (editor.modo === 'nueva') {
        await onCrear?.(editor.inventario, editor.nombre);
      } else {
        await onRenombrar?.(editor.categoriaId, editor.nombre);
      }
      setEditor(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  function botonAccion(etiqueta, onClick, peligro, Icono) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={etiqueta}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition active:scale-95 active:bg-relleno ${
          peligro ? 'text-peligro' : 'text-texto-suave'
        }`}
      >
        <Icono className="h-4 w-4" />
      </button>
    );
  }

  return (
    <section className="tarjeta overflow-hidden">
      <div className="border-b border-separador px-4 py-3">
        <h2 className="text-[13px] font-semibold">Categorías</h2>
        <p className="mt-0.5 text-[11px] leading-relaxed text-texto-tenue">
          Renombra o elimina una categoría sin tocar sus productos.
        </p>
      </div>

      {grupos.map((grupo, indice) => (
        <div key={grupo.clave} className={indice > 0 ? 'border-t border-separador' : ''}>
          <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-3">
            <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] font-semibold text-texto-suave">
              <span className={`h-2 w-2 shrink-0 rounded-full ${grupo.tema.punto}`} />
              <span className="truncate">{grupo.tema.nombre}</span>
            </span>
            <button
              type="button"
              onClick={() => abrirNueva(grupo.clave)}
              className={`inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-3 text-[11.5px] font-semibold transition active:scale-[0.97] ${grupo.tema.fondoSuave} ${grupo.tema.texto}`}
            >
              <IconoMas className="h-3.5 w-3.5" />
              Nueva
            </button>
          </div>

          <ul className="pb-1">
            {grupo.categorias.length === 0 &&
              !(editor?.modo === 'nueva' && editor.inventario === grupo.clave) && (
                <li className="px-4 py-2.5 text-[12px] text-texto-tenue">
                  Todavía no hay categorías en este inventario.
                </li>
              )}

            {grupo.categorias.map((categoria) => {
              if (editor?.modo === 'renombrar' && editor.categoriaId === categoria.id) {
                return (
                  <EditorFila
                    key={categoria.id}
                    editor={editor}
                    tema={grupo.tema}
                    error={error}
                    guardando={guardando}
                    onCambiar={(nombre) => setEditor((actual) => ({ ...actual, nombre }))}
                    onGuardar={guardar}
                    onCancelar={cancelar}
                  />
                );
              }

              const cantidad = conteo.get(categoria.id) ?? 0;
              return (
                <li key={categoria.id} className="px-2">
                  <div className="flex items-center gap-1 py-0.5 pr-1">
                    <button
                      type="button"
                      onClick={() => onVerCategoria?.(grupo.clave, categoria.id)}
                      className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-[12px] px-2 text-left transition active:bg-relleno"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] ${grupo.tema.fondoSuave} ${grupo.tema.texto}`}
                      >
                        <IconoEtiqueta className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium">
                          {categoria.nombre}
                        </span>
                        <span className="tnum block text-[11px] text-texto-tenue">
                          {cantidad} producto{cantidad === 1 ? '' : 's'}
                        </span>
                      </span>
                      <IconoChevron className="h-4 w-4 shrink-0 -rotate-90 text-texto-tenue" />
                    </button>
                    {botonAccion(
                      `Renombrar ${categoria.nombre}`,
                      () => abrirRenombrar(grupo.clave, categoria),
                      false,
                      IconoEditar,
                    )}
                    {botonAccion(
                      `Eliminar ${categoria.nombre}`,
                      () => onEliminar?.(categoria, cantidad),
                      true,
                      IconoEliminar,
                    )}
                  </div>
                </li>
              );
            })}

            {editor?.modo === 'nueva' && editor.inventario === grupo.clave && (
              <EditorFila
                editor={editor}
                tema={grupo.tema}
                error={error}
                guardando={guardando}
                onCambiar={(nombre) => setEditor((actual) => ({ ...actual, nombre }))}
                onGuardar={guardar}
                onCancelar={cancelar}
              />
            )}

            {grupo.sinCategoria > 0 && (
              <li className="px-2">
                <button
                  type="button"
                  onClick={() => onVerCategoria?.(grupo.clave, 'sin')}
                  className="fila-ajuste min-h-12 rounded-[12px] px-2"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-relleno text-texto-tenue">
                    <IconoEtiqueta className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-texto-suave">
                    Sin categoría
                  </span>
                  <span className="tnum text-[12px] font-semibold text-texto-tenue">
                    {grupo.sinCategoria}
                  </span>
                  <IconoChevron className="h-4 w-4 -rotate-90 text-texto-tenue" />
                </button>
              </li>
            )}
          </ul>
        </div>
      ))}
    </section>
  );
}
