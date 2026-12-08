import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const carpeta = join(raiz, 'public', 'icons');
mkdirSync(carpeta, { recursive: true });

const VERDE = [20, 83, 45];
const AZUL = [30, 58, 138];
const BLANCO = [248, 250, 252];

function colorIcono(x, y, tam) {
  // Fondo diagonal verde / azul.
  const fondo = x + y < tam * 0.95 ? VERDE : AZUL;

  const cuerpo = redondeado(x, y, tam * 0.23, tam * 0.3, tam * 0.77, tam * 0.72, tam * 0.06);
  if (!cuerpo) return fondo;

  // Tres líneas tipo lista de inventario.
  const altoLinea = tam * 0.055;
  const margen = tam * 0.08;
  const lineas = [
    [0.38, VERDE],
    [0.485, [100, 116, 139]],
    [0.59, AZUL],
  ];
  for (const [posicion, color] of lineas) {
    const inicio = tam * posicion;
    if (y >= inicio && y <= inicio + altoLinea && x >= tam * 0.31 && x <= tam * 0.69 - margen * 0) {
      return color;
    }
  }
  return BLANCO;
}

function redondeado(x, y, x0, y0, x1, y1, radio) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + radio), x1 - radio);
  const cy = Math.min(Math.max(y, y0 + radio), y1 - radio);
  return (x - cx) ** 2 + (y - cy) ** 2 <= radio ** 2 + 0.5;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function trozo(tipo, datos) {
  const longitud = Buffer.alloc(4);
  longitud.writeUInt32BE(datos.length);
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([longitud, cuerpo, crc]);
}

function crearPng(tam, escala = 4) {
  const alto = tam;
  const ancho = tam;
  const filas = [];
  for (let y = 0; y < alto; y += 1) {
    const fila = Buffer.alloc(1 + ancho * 4);
    fila[0] = 0;
    for (let x = 0; x < ancho; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < escala; sy += 1) {
        for (let sx = 0; sx < escala; sx += 1) {
          const [cr, cg, cb] = colorIcono(x + (sx + 0.5) / escala, y + (sy + 0.5) / escala, tam);
          r += cr;
          g += cg;
          b += cb;
        }
      }
      const n = escala * escala;
      const offset = 1 + x * 4;
      fila[offset] = Math.round(r / n);
      fila[offset + 1] = Math.round(g / n);
      fila[offset + 2] = Math.round(b / n);
      fila[offset + 3] = 255;
    }
    filas.push(fila);
  }

  const cabecera = Buffer.alloc(13);
  cabecera.writeUInt32BE(ancho, 0);
  cabecera.writeUInt32BE(alto, 4);
  cabecera[8] = 8; // bits por canal
  cabecera[9] = 6; // RGBA
  const datos = deflateSync(Buffer.concat(filas));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    trozo('IHDR', cabecera),
    trozo('IDAT', datos),
    trozo('IEND', Buffer.alloc(0)),
  ]);
}

const iconos = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
];

for (const [nombre, tam] of iconos) {
  writeFileSync(join(carpeta, nombre), crearPng(tam));
}

// Maskable: el mismo arte con margen de seguridad alrededor.
const maskable = crearPng(512);
writeFileSync(join(carpeta, 'icon-maskable-512.png'), maskable);

console.log('Iconos generados en public/icons');
