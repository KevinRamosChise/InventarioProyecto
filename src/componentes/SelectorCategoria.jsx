import { IconoEtiqueta, IconoMas } from './Iconos.jsx';

function Chip({ activo, tema, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold transition active:scale-[0.98] ${
        activo ? `${tema.fondo} text-white shadow-sm` : 'bg-relleno text-texto-suave'
      }`}
    >
      {children}
    </button>
  );
}

export default function SelectorCategoria({
  categorias = [],
  tema,
  categoriaId = '',
  onSeleccionar,
  creando = false,
  onCrear,
  nuevaCategoria = '',
  onCambiarNueva,
  error,
  idPrefijo = 'categoria',
}) {
  return (
    <div>
      <span className="etiqueta-campo">
        Categoría <span className="font-normal text-texto-tenue">(opcional)</span>
      </span>

      <div
        className="mt-2 flex flex-wrap gap-1.5"
        role="group"
        aria-label="Categoría del producto"
      >
        <Chip activo={!creando && !categoriaId} tema={tema} onClick={() => onSeleccionar('')}>
          Sin categoría
        </Chip>

        {categorias.map((categoria) => (
          <Chip
            key={categoria.id}
            activo={!creando && categoriaId === categoria.id}
            tema={tema}
            onClick={() => onSeleccionar(categoria.id)}
          >
            <IconoEtiqueta className="h-3.5 w-3.5 opacity-80" />
            {categoria.nombre}
          </Chip>
        ))}

        <Chip activo={creando} tema={tema} onClick={onCrear}>
          <IconoMas className="h-3.5 w-3.5" />
          Nueva
        </Chip>
      </div>

      {creando && (
        <div className="mt-2">
          <input
            id={`${idPrefijo}-nueva`}
            type="text"
            value={nuevaCategoria}
            onChange={(e) => onCambiarNueva(e.target.value)}
            maxLength={60}
            autoFocus
            autoComplete="off"
            placeholder="Ej. Servilletas"
            className={`campo ${error ? 'campo-error' : ''}`}
          />
          {error && <p className="mt-1.5 text-[12px] font-medium text-peligro">{error}</p>}
        </div>
      )}

      {!creando && (
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-texto-tenue">
          Agrupa productos como Servilletas, Arroz o Bolsas.
        </p>
      )}
    </div>
  );
}
