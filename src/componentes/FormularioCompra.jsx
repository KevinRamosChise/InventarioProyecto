import { useState } from 'react';
import { calcularCifras, ultimaCompra } from '../lib/calculos.js';
import { actualizarCompra, agregarCompra } from '../lib/datos.js';
import { formatoFecha, formatoSoles, hoyISO } from '../lib/formato.js';
import { TEMAS } from '../lib/temas.js';
import { compraDesdeFormulario, validarCompra } from '../lib/validacion.js';
import CamposCompra from './CamposCompra.jsx';
import { Spinner } from './Estados.jsx';
import Modal from './Modal.jsx';

export default function FormularioCompra({ producto, compra, onCerrar, onGuardado }) {
  const anterior = compra ? null : ultimaCompra(producto.compras);
  const tema = TEMAS[producto.inventario] ?? TEMAS.abarrotes;

  const [valores, setValores] = useState(() =>
    compra
      ? {
          fecha: compra.fecha,
          unidades_por_pack: String(compra.unidades_por_pack),
          precio_pack: String(compra.precio_pack),
          venta_unidad: compra.venta_unidad === null ? '' : String(compra.venta_unidad),
          venta_pack: compra.venta_pack === null ? '' : String(compra.venta_pack),
          fecha_vencimiento: compra.fecha_vencimiento === null ? '' : String(compra.fecha_vencimiento),
        }
      : {
          fecha: hoyISO(),
          unidades_por_pack: '',
          precio_pack: '',
          venta_unidad: anterior?.venta_unidad ? String(anterior.venta_unidad) : '',
          venta_pack: anterior?.venta_pack ? String(anterior.venta_pack) : '',
          fecha_vencimiento: anterior?.fecha_vencimiento === null ? '' : String(anterior.fecha_vencimiento),
        },
  );
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cifrasAnterior = anterior
    ? calcularCifras({
        precioPack: anterior.precio_pack,
        unidadesPorPack: anterior.unidades_por_pack,
        ventaUnidad: anterior.venta_unidad,
        ventaPack: anterior.venta_pack,
      })
    : null;

  function cambiarValor(campo, valor) {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    setErrores((previos) => ({ ...previos, [campo]: undefined }));
  }

  async function enviar(e) {
    e.preventDefault();
    if (guardando) return;

    const nuevosErrores = validarCompra(valores);
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    setGuardando(true);
    setErrorServidor('');
    try {
      const datos = compraDesdeFormulario(valores);
      if (compra) {
        await actualizarCompra(compra.id, datos);
        onGuardado('Compra actualizada.');
      } else {
        await agregarCompra(producto.id, datos);
        onGuardado('Compra agregada.');
      }
    } catch (error) {
      setErrorServidor(error.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal
      titulo={compra ? 'Editar compra' : 'Nueva compra'}
      subtitulo={producto.nombre}
      etiqueta={tema.nombre}
      onCerrar={guardando ? () => {} : onCerrar}
    >
      <form onSubmit={enviar} className="space-y-5" noValidate>
        {anterior && cifrasAnterior && (
          <div className="rounded-[16px] bg-superficie-2 p-3.5 text-[12px] leading-relaxed text-texto-suave">
            <p className="font-semibold text-texto">Compra anterior</p>
            <p className="mt-1">
              {formatoFecha(anterior.fecha)} · {anterior.unidades_por_pack} unid. por pack ·{' '}
              {formatoSoles(anterior.precio_pack)} el pack · costo{' '}
              <span className="tnum font-medium text-texto">
                {formatoSoles(cifrasAnterior.costoUnidad)}
              </span>{' '}
              por unidad
            </p>
          </div>
        )}

        <CamposCompra
          valores={valores}
          onCambio={cambiarValor}
          errores={errores}
          idPrefijo={compra ? `editar-${compra.id}` : 'nueva'}
        />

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
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
