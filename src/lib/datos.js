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

function normalizarCompra(compra) {
  return {
    ...compra,
    unidades_por_pack: Number(compra.unidades_por_pack),
    precio_pack: Number(compra.precio_pack),
    venta_unidad: Number(compra.venta_unidad),
  };
}

/** Productos con todas sus compras (sin ordenar; la app las analiza). */
export async function listarProductos() {
  const datos = await ejecutar(
    supabase
      .from('productos')
      .select(
        'id, inventario, nombre, detalle, creado_en, compras ( id, producto_id, fecha, unidades_por_pack, precio_pack, venta_unidad, creado_en )',
      )
      .order('nombre', { ascending: true }),
  );

  return (datos ?? []).map((producto) => ({
    ...producto,
    compras: (producto.compras ?? []).map(normalizarCompra),
  }));
}

/**
 * Crea el producto y su primera compra. Si la compra falla, elimina el
 * producto recién creado para no dejar registros huérfanos.
 */
export async function crearProductoConCompra({ inventario, nombre, detalle, compra }) {
  const producto = await ejecutar(
    supabase
      .from('productos')
      .insert({
        inventario,
        nombre: nombre.trim(),
        detalle: detalle?.trim() ? detalle.trim() : null,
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
  });

  if (error) {
    await supabase.from('productos').delete().eq('id', producto.id);
    throw new Error(traducirError(error));
  }

  return producto.id;
}

export async function agregarCompra(productoId, compra) {
  await ejecutar(
    supabase.from('compras').insert({
      producto_id: productoId,
      fecha: compra.fecha,
      unidades_por_pack: compra.unidades_por_pack,
      precio_pack: compra.precio_pack,
      venta_unidad: compra.venta_unidad,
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
