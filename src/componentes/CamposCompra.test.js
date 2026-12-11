import { describe, expect, it } from 'vitest';
import { calcularPreciosSugeridos } from './CamposCompra.jsx';

describe('calcularPreciosSugeridos', () => {
  it('devuelve lista vacía si falta unidades o venta por unidad', () => {
    expect(calcularPreciosSugeridos({ unidadesPorPack: '', ventaUnidad: '1.80' })).toEqual([]);
    expect(calcularPreciosSugeridos({ unidadesPorPack: '12', ventaUnidad: '' })).toEqual([]);
    expect(calcularPreciosSugeridos({ unidadesPorPack: '0', ventaUnidad: '1.80' })).toEqual([]);
  });

  it('calcula equivalente, -5% y -10% sin requerir costo del pack', () => {
    const sugeridos = calcularPreciosSugeridos({
      unidadesPorPack: '12',
      ventaUnidad: '1.80',
      precioPack: '',
    });

    expect(sugeridos).toEqual([
      { clave: 'igual', etiqueta: 'Equivalente', precio: 21.6, ganancia: null },
      { clave: 'desc-5', etiqueta: '-5% pack', precio: 20.52, ganancia: null },
      { clave: 'desc-10', etiqueta: '-10% pack', precio: 19.44, ganancia: null },
    ]);
  });

  it('incluye la ganancia estimada cuando ya se ingresó el precio del pack', () => {
    const sugeridos = calcularPreciosSugeridos({
      unidadesPorPack: '12',
      ventaUnidad: '1.80',
      precioPack: '13.00',
    });

    expect(sugeridos.map((s) => s.ganancia)).toEqual([8.6, 7.52, 6.44]);
  });
});
