import { describe, expect, it } from 'vitest';
import { bandaElastica, proyectarMomento } from './resorte.js';

describe('resorte', () => {
  it('proyectarMomento proyecta hacia adelante en la dirección de la velocidad', () => {
    expect(proyectarMomento(0)).toBe(0);
    expect(proyectarMomento(1000, 0.996)).toBeCloseTo(249, 1);
    expect(proyectarMomento(-500, 0.996)).toBeCloseTo(-124.5, 1);
  });

  it('bandaElastica aplica resistencia progresiva y nunca supera dimension', () => {
    const leve = bandaElastica(-20, 300, 0.55);
    const fuerte = bandaElastica(-400, 300, 0.55);

    expect(leve).toBeLessThan(0);
    expect(Math.abs(leve)).toBeLessThan(20);
    expect(Math.abs(fuerte)).toBeGreaterThan(Math.abs(leve));
    expect(Math.abs(fuerte)).toBeLessThan(300);
  });
});
