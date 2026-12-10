import { supabase } from './supabase.js';

function traducirError(error) {
  const codigo = error?.code;
  const mensaje = error?.message ?? '';

  if (codigo === '23505') {
    return 'Ya existe un producto con ese nombre en este inventario.';
  }
  if (codigo === '23503') {
    return 'El producto ya no existe. Actualiza la lista e inténtalo de nuevo.';
  }
  if (codigo === '23514') {
    return 'Revisa los datos: las cantidades y los precios deben ser mayores que cero.';
  }
  if (codigo === '42501' || /row-level security/i.test(mensaje)) {
    return 'Tu sesión no tiene permisos o venció. Vuelve a iniciar sesión.';
  }
  if (/jwt expired|invalid jwt|not authenticated/i.test(mensaje)) {
    return 'Tu sesión venció. Vuelve a iniciar sesión.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(mensaje)) {
    return 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.';
  }
  return 'No se pudo completar la operación. Inténtalo de nuevo.';
}

async function ejecutar(consulta) {
  const { data, error } = await consulta;
  if (error) throw new Error(traducirError(error));
  return data;
}

function numeroOpcional(valor) {
  return valor === null || valor === undefined ? null : Number(valor);
}

function normalizarCompra(compra) {
  return {
    ...compra,
    unidades_por_pack: Number(compra.unidades_por_pack),
    precio_pack: Number(compra.precio_pack),
    venta_unidad: numeroOpcional(compra.venta_unidad),
    venta_pack: numeroOpcional(compra.venta_pack),
    fecha_vencimiento: compra.fecha_vencimiento ?? null,
  };
}

function normalizarCategoria(categoria) {
  if (!categoria) return null;
  return Array.isArray(categoria) ? (categoria[0] ?? null) : categoria;
}

function escaparLike(texto) {
  return texto.replace(/[\\%_]/g, '\\$&');
}

function limpiarNombreCategoria(nombre) {
  return String(nombre ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function traducirErrorCategoria(error) {
  if (error?.code === '23505') {
    return 'Ya existe una categoría con ese nombre en este inventario.';
  }
  if (error?.code === '23514') {
    return 'El nombre de la categoría debe tener entre 1 y 60 caracteres.';
  }
  return traducirError(error);
}

/** Categorías de ambos inventarios, ordenadas alfabéticamente. */
export async function listarCategorias() {
  return await ejecutar(
    supabase
      .from('categorias')
      .select('id, inventario, nombre, creado_en')
      .order('nombre', { ascending: true }),
  );
}

/** Busca (sin distinguir mayúsculas) o crea una categoría dentro de un inventario. */
export async function obtenerOCrearCategoria(inventario, nombre) {
  const limpio = String(nombre ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!limpio) return null;

  const existente = await ejecutar(
    supabase
      .from('categorias')
      .select('id')
      .eq('inventario', inventario)
      .ilike('nombre', escaparLike(limpio))
      .limit(1)
      .maybeSingle(),
  );
  if (existente?.id) return existente.id;

  const { data, error } = await supabase
    .from('categorias')
    .insert({ inventario, nombre: limpio })
    .select('id')
    .single();

  if (!error) return data.id;

  if (error.code === '23505') {
    const otra = await ejecutar(
      supabase
        .from('categorias')
        .select('id')
        .eq('inventario', inventario)
        .ilike('nombre', escaparLike(limpio))
        .limit(1)
        .maybeSingle(),
    );
    if (otra?.id) return otra.id;
  }

  throw new Error(traducirError(error));
}

/** Crea una categoría nueva dentro de un inventario. */
export async function crearCategoria(inventario, nombre) {
  const limpio = limpiarNombreCategoria(nombre);
  const { data, error } = await supabase
    .from('categorias')
    .insert({ inventario, nombre: limpio })
    .select('id, inventario, nombre, creado_en')
    .single();

  if (error) throw new Error(traducirErrorCategoria(error));
  return data;
}

/** Cambia el nombre de una categoría; los productos la conservan. */
export async function renombrarCategoria(categoriaId, nombre) {
  const limpio = limpiarNombreCategoria(nombre);
  const { data, error } = await supabase
    .from('categorias')
    .update({ nombre: limpio })
    .eq('id', categoriaId)
    .select('id, inventario, nombre, creado_en')
    .single();

  if (error) throw new Error(traducirErrorCategoria(error));
  return data;
}

/** Elimina una categoría; sus productos quedan sin categoría (FK on delete set null). */
export async function eliminarCategoria(categoriaId) {
  await ejecutar(supabase.from('categorias').delete().eq('id', categoriaId));
}

/** Productos con su categoría y todas sus compras (sin ordenar; la app las analiza). */
export async function listarProductos() {
  const datos = await ejecutar(
    supabase
      .from('productos')
      .select(
        'id, inventario, nombre, detalle, categoria_id, creado_en, categorias ( id, nombre ), compras ( id, producto_id, fecha, unidades_por_pack, precio_pack, venta_unidad, venta_pack, fecha_vencimiento, creado_en )',
      )
      .order('nombre', { ascending: true }),
  );

  return (datos ?? []).map((producto) => {
    const { categorias, ...resto } = producto;
    return {
      ...resto,
      categoria: normalizarCategoria(categorias),
      compras: (producto.compras ?? []).map(normalizarCompra),
    };
  });
}

/**
 * Crea el producto y su primera compra. Si la compra falla, elimina el
 * producto recién creado para no dejar registros huérfanos.
 */
export async function crearProductoConCompra({
  inventario,
  nombre,
  detalle,
  categoriaId,
  categoriaNombre,
  compra,
}) {
  const categoria = categoriaId
    ? categoriaId
    : categoriaNombre
      ? await obtenerOCrearCategoria(inventario, categoriaNombre)
      : null;

  const producto = await ejecutar(
    supabase
      .from('productos')
      .insert({
        inventario,
        nombre: nombre.trim(),
        detalle: detalle?.trim() ? detalle.trim() : null,
        categoria_id: categoria,
      })
      .select('id')
      .single(),
  );

  const { error } = await supabase.from('compras').insert({
    producto_id: producto.id,
    fecha: compra.fecha,
    unidades_por_pack: compra.unidades_por_pack,
    precio_pack: compra.precio_pack,
    venta_unidad: compra.venta_unidad,
    venta_pack: compra.venta_pack,
    fecha_vencimiento: compra.fecha_vencimiento || null,
  });

  if (error) {
    await supabase.from('productos').delete().eq('id', producto.id);
    throw new Error(traducirError(error));
  }

  return producto.id;
}

/** Actualiza nombre, detalle y categoría de un producto existente. */
export async function actualizarProducto(
  productoId,
  { inventario, nombre, detalle, categoriaId, categoriaNombre },
) {
  const categoria = categoriaId
    ? categoriaId
    : categoriaNombre
      ? await obtenerOCrearCategoria(inventario, categoriaNombre)
      : null;

  await ejecutar(
    supabase
      .from('productos')
      .update({
        nombre: nombre.trim(),
        detalle: detalle?.trim() ? detalle.trim() : null,
        categoria_id: categoria,
      })
      .eq('id', productoId),
  );
}

export async function agregarCompra(productoId, compra) {
  await ejecutar(
    supabase.from('compras').insert({
      producto_id: productoId,
      fecha: compra.fecha,
      unidades_por_pack: compra.unidades_por_pack,
      precio_pack: compra.precio_pack,
      venta_unidad: compra.venta_unidad,
      venta_pack: compra.venta_pack,
      fecha_vencimiento: compra.fecha_vencimiento || null,
    }),
  );
}

export async function actualizarCompra(compraId, compra) {
  await ejecutar(
    supabase
      .from('compras')
      .update({
        fecha: compra.fecha,
        unidades_por_pack: compra.unidades_por_pack,
        precio_pack: compra.precio_pack,
        venta_unidad: compra.venta_unidad,
        venta_pack: compra.venta_pack,
        fecha_vencimiento: compra.fecha_vencimiento || null,
      })
      .eq('id', compraId),
  );
}

export async function eliminarCompra(compraId) {
  await ejecutar(supabase.from('compras').delete().eq('id', compraId));
}

export async function eliminarProducto(productoId) {
  await ejecutar(supabase.from('productos').delete().eq('id', productoId));
}

export { traducirError };
