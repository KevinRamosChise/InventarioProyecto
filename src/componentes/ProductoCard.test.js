import { describe, expect, it } from 'vitest';
import { analizarHistorial } from '../lib/calculos.js';
import {
  calcularVariacionPack,
  construirFilasRentabilidad,
  formatoFechaCorta,
  formatoMonto,
} from './ProductoCard.jsx';

describe('ProductoCard lógica derivada', () => {
  it('caso Cielo Alcalina: pack 12, costo 13.00, venta/u 1.80, venta pack 16.50, anterior 12.50', () => {
    const historial = analizarHistorial([
      {
        id: '1',
        fecha: '2026-12-01',
        unidades_por_pack: 12,
        precio_pack: 12.5,
        venta_unidad: 1.8,
        venta_pack: 16.5,
      },
      {
        id: '2',
        fecha: '2026-12-10',
        unidades_por_pack: 12,
        precio_pack: 13.0,
        venta_unidad: 1.8,
        venta_pack: 16.5,
      },
    ]);

    const [ultima, anterior] = historial;
    const variacion = calcularVariacionPack(ultima.precio_pack, anterior.precio_pack);
    const filas = construirFilasRentabilidad(ultima);

    expect(variacion.estado).toBe('subio');
    expect(variacion.texto).toBe('▲ +S/ 0.50');
    expect(formatoFechaCorta(anterior.fecha)).toBe('01/12');

    expect(filas).toHaveLength(3);

    const unidad = filas.find((f) => f.clave === 'unidad');
    expect(formatoMonto(unidad.costo)).toBe('1.08');
    expect(formatoMonto(unidad.venta)).toBe('1.80');
    expect(formatoMonto(unidad.ganancia)).toBe('0.72');
    expect(unidad.margen).toBe(40);

    const pack = filas.find((f) => f.clave === 'pack');
    expect(formatoMonto(pack.costo)).toBe('13.00');
    expect(formatoMonto(pack.venta)).toBe('16.50');
    expect(formatoMonto(pack.ganancia)).toBe('3.50');
    expect(pack.margen).toBe(21);

    const packUnid = filas.find((f) => f.clave === 'pack-unidades');
    expect(formatoMonto(packUnid.costo)).toBe('13.00');
    expect(formatoMonto(packUnid.venta)).toBe('21.60');
    expect(formatoMonto(packUnid.ganancia)).toBe('8.60');
    expect(packUnid.margen).toBe(40);
  });

  it('caso Agua Pura Vida 3L: muestra las tres filas aunque "Pack x unid." coincida con Pack', () => {
    const historial = analizarHistorial([
      {
        id: '1',
        fecha: '2026-12-10',
        unidades_por_pack: 6,
        precio_pack: 10.2,
        venta_unidad: 3.0,
        venta_pack: 18.0,
      },
    ]);

    const [ultima, anterior] = historial;
    const variacion = calcularVariacionPack(ultima.precio_pack, anterior?.precio_pack ?? null);
    const filas = construirFilasRentabilidad(ultima);

    expect(variacion.estado).toBe('primero');
    expect(variacion.texto).toBe('Primer registro');
    expect(filas.map((f) => f.clave)).toEqual(['unidad', 'pack', 'pack-unidades']);

    const pack = filas.find((f) => f.clave === 'pack');
    const packUnid = filas.find((f) => f.clave === 'pack-unidades');
    expect(formatoMonto(pack.venta)).toBe('18.00');
    expect(formatoMonto(packUnid.venta)).toBe('18.00');
  });

  it('producto sin precio de venta por pack: muestra la fila "Pack" con venta vacía', () => {
    const historial = analizarHistorial([
      {
        id: '1',
        fecha: '2026-12-10',
        unidades_por_pack: 10,
        precio_pack: 15.0,
        venta_unidad: 2.0,
        venta_pack: null,
      },
    ]);

    const [ultima] = historial;
    const filas = construirFilasRentabilidad(ultima);

    expect(filas.map((f) => f.clave)).toEqual(['unidad', 'pack', 'pack-unidades']);

    const pack = filas.find((f) => f.clave === 'pack');
    expect(pack.venta).toBeNull();
    expect(pack.ganancia).toBeNull();
    expect(pack.margen).toBeNull();

    const packUnid = filas.find((f) => f.clave === 'pack-unidades');
    expect(formatoMonto(packUnid.venta)).toBe('20.00');
  });

  it('variación de costo del pack cuando baja o no cambia', () => {
    expect(calcularVariacionPack(11.5, 12.0)).toEqual({
      estado: 'bajo',
      diferencia: -0.5,
      texto: '▼ −S/ 0.50',
    });
    expect(calcularVariacionPack(12.0, 12.0)).toEqual({
      estado: 'igual',
      diferencia: 0,
      texto: '= sin cambio',
    });
  });
});
