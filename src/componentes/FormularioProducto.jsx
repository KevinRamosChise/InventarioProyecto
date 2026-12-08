import { useState } from 'react';
import { crearProductoConCompra } from '../lib/datos.js';
import { hoyISO } from '../lib/formato.js';
import { compraDesdeFormulario, validarCompra, validarNombre } from '../lib/validacion.js';
import CamposCompra from './CamposCompra.jsx';
import { Spinner } from './Estados.jsx';
import Modal from './Modal.jsx';

const inventarios = [
  {
    valor: 'abarrotes',
    etiqueta: 'Abarrotes/Varios',
    activo: 'bg-abarrotes text-white border-abarrotes',
  },
  {
    valor: 'descartables',
    etiqueta: 'Descartables',
    activo: 'bg-descartables text-white border-descartables',
  },
];

export default function FormularioProducto({
  inventarioInicial,
  nombreInicial = '',
  onCerrar,
  onGuardado,
}) {
  const [inventario, setInventario] = useState(inventarioInicial ?? 'abarrotes');
  const [nombre, setNombre] = useState(nombreInicial);
  const [detalle, setDetalle] = useState('');
  const [valores, setValores] = useState({
    fecha: hoyISO(),
    unidades_por_pack: '',
    precio_pack: '',
    venta_unidad: '',
  });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [guardando, setGuardando] = useState(false);

  function cambiarValor(campo, valor) {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    setErrores((previos) => ({ ...previos, [campo]: undefined }));
  }

  async function enviar(e) {
    e.preventDefault();
    if (guardando) return;

    const erroresNombre = validarNombre(nombre);
    const erroresCompra = validarCompra(valores);
    const nuevosErrores = {
      ...erroresCompra,
      ...(erroresNombre ? { nombre: erroresNombre } : {}),
    };

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    setGuardando(true);
    setErrorServidor('');
    try {
      await crearProductoConCompra({
        inventario,
        nombre,
        detalle,
        compra: compraDesdeFormulario(valores),
      });
      onGuardado('Producto registrado con su primera compra.');
    } catch (error) {
      setErrorServidor(error.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal
      titulo="Nuevo producto"
      subtitulo="Registra el producto y su primera compra."
      etiqueta="Inventario"
      onCerrar={guardando ? () => {} : onCerrar}
    >
      <form onSubmit={enviar} className="space-y-4" noValidate>
        <div>
          <span className="text-sm font-semibold text-slate-700">Inventario</span>
          <div className="mt-1 grid grid-cols-2 gap-2" role="group" aria-label="Inventario">
            {inventarios.map((opcion) => (
              <button
                key={opcion.valor}
                type="button"
                aria-pressed={inventario === opcion.valor}
                onClick={() => setInventario(opcion.valor)}
                className={`min-h-12 rounded-xl border px-2 text-sm font-semibold transition ${
                  inventario === opcion.valor
                    ? opcion.activo
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {opcion.etiqueta}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="producto-nombre" className="text-sm font-semibold text-slate-700">
            Nombre
          </label>
          <input
            id="producto-nombre"
            type="text"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              setErrores((previos) => ({ ...previos, nombre: undefined }));
            }}
            autoComplete="off"
            placeholder="Ej. Servilletas Elite Verde"
            className={`mt-1 min-h-12 w-full rounded-xl border bg-white px-3 py-3 shadow-sm outline-none transition focus:ring-2 ${
              errores.nombre
                ? 'border-red-400 focus:ring-red-100'
                : 'border-slate-300 focus:ring-slate-200'
            }`}
          />
          {errores.nombre && (
            <p className="mt-1 text-xs font-medium text-red-600">{errores.nombre}</p>
          )}
        </div>

        <div>
          <label htmlFor="producto-detalle" className="text-sm font-semibold text-slate-700">
            Detalle <span className="font-normal text-slate-400">(opcional)</span>
          </label>
          <textarea
            id="producto-detalle"
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            rows={2}
            maxLength={300}
            placeholder="Marca, tamaño, presentación…"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 shadow-sm outline-none transition focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div className="border-t border-slate-100 pt-4">
          <h3 className="mb-3 text-sm font-bold text-slate-800">Primera compra</h3>
          <CamposCompra
            valores={valores}
            onCambio={cambiarValor}
            errores={errores}
            idPrefijo="nuevo"
          />
        </div>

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
              inventario === 'abarrotes' ? 'bg-abarrotes' : 'bg-descartables'
            }`}
          >
            {guardando ? <Spinner className="h-4 w-4" /> : null}
            {guardando ? 'Guardando…' : 'Guardar producto'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
