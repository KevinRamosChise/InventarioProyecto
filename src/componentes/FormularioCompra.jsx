import { useState } from 'react';
import { calcularCifras, ultimaCompra } from '../lib/calculos.js';
import { actualizarCompra, agregarCompra } from '../lib/datos.js';
import { formatoFecha, formatoSoles, hoyISO } from '../lib/formato.js';
import { compraDesdeFormulario, validarCompra } from '../lib/validacion.js';
import CamposCompra from './CamposCompra.jsx';
import { Spinner } from './Estados.jsx';
import Modal from './Modal.jsx';

export default function FormularioCompra({ producto, compra, onCerrar, onGuardado }) {
  const anterior = compra ? null : ultimaCompra(producto.compras);

  const [valores, setValores] = useState(() =>
    compra
      ? {
          fecha: compra.fecha,
          unidades_por_pack: String(compra.unidades_por_pack),
          precio_pack: String(compra.precio_pack),
          venta_unidad: String(compra.venta_unidad),
        }
      : {
          fecha: hoyISO(),
          unidades_por_pack: '',
          precio_pack: '',
          venta_unidad: anterior ? String(anterior.venta_unidad) : '',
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
      etiqueta={producto.inventario === 'abarrotes' ? 'Abarrotes/Varios' : 'Descartables'}
      onCerrar={guardando ? () => {} : onCerrar}
    >
      <form onSubmit={enviar} className="space-y-4" noValidate>
        {anterior && cifrasAnterior && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-700">Compra anterior</p>
            <p className="mt-0.5">
              {formatoFecha(anterior.fecha)} · {anterior.unidades_por_pack} unid. por pack ·{' '}
              {formatoSoles(anterior.precio_pack)} el pack · costo{' '}
              {formatoSoles(cifrasAnterior.costoUnidad)} por unidad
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
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorServidor}
          </p>
        )}

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="min-h-12 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow disabled:opacity-60 ${
              producto.inventario === 'abarrotes' ? 'bg-abarrotes' : 'bg-descartables'
            }`}
          >
            {guardando ? <Spinner className="h-4 w-4" /> : null}
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
