import { aNumero } from './formato.js';

export function validarNombre(nombre) {
  const limpio = (nombre ?? '').trim();
  if (!limpio) return 'Escribe el nombre del producto.';
  if (limpio.length > 120) return 'El nombre no puede superar los 120 caracteres.';
  return '';
}

export function validarCategoria(nombre) {
  const limpio = (nombre ?? '').trim();
  if (!limpio) return 'Escribe el nombre de la categoría.';
  if (limpio.length > 60) return 'La categoría no puede superar los 60 caracteres.';
  return '';
}

export function validarCompra(valores) {
  const errores = {};

  if (!valores.fecha) {
    errores.fecha = 'Selecciona la fecha de compra.';
  }

  const unidades = aNumero(valores.unidades_por_pack);
  if (!Number.isInteger(unidades) || unidades <= 0) {
    errores.unidades_por_pack = 'Ingresa un número entero mayor que 0.';
  }

  const precio = aNumero(valores.precio_pack);
  if (!(precio > 0)) {
    errores.precio_pack = 'Ingresa un precio mayor que 0.';
  }

  const ventaUnidad = aNumero(valores.venta_unidad);
  const ventaPack = aNumero(valores.venta_pack);
  const tieneUnidad = ventaUnidad > 0;
  const tienePack = ventaPack > 0;

  if (String(valores.venta_unidad ?? '').trim() !== '' && !tieneUnidad) {
    errores.venta_unidad = 'Ingresa un precio mayor que 0 o déjalo vacío.';
  }
  if (String(valores.venta_pack ?? '').trim() !== '' && !tienePack) {
    errores.venta_pack = 'Ingresa un precio mayor que 0 o déjalo vacío.';
  }
  if (!tieneUnidad && !tienePack) {
    errores.venta = 'Ingresa al menos un precio de venta: por unidad o por pack.';
  }

  return errores;
}

function precioOpcional(valor) {
  const numero = aNumero(valor);
  return numero > 0 ? numero : null;
}

export function compraDesdeFormulario(valores) {
  return {
    fecha: valores.fecha,
    unidades_por_pack: Math.trunc(aNumero(valores.unidades_por_pack)),
    precio_pack: aNumero(valores.precio_pack),
    venta_unidad: precioOpcional(valores.venta_unidad),
    venta_pack: precioOpcional(valores.venta_pack),
    fecha_vencimiento: valores.fecha_vencimiento || null,
  };
}
