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

  const venta = aNumero(valores.venta_unidad);
  if (!(venta > 0)) {
    errores.venta_unidad = 'Ingresa un precio mayor que 0.';
  }

  return errores;
}

export function compraDesdeFormulario(valores) {
  return {
    fecha: valores.fecha,
    unidades_por_pack: Math.trunc(aNumero(valores.unidades_por_pack)),
    precio_pack: aNumero(valores.precio_pack),
    venta_unidad: aNumero(valores.venta_unidad),
  };
}
