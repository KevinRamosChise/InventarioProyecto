import { useEffect, useState } from 'react';

const CLAVE = 'inventario-tema';
const CONSULTA_OSCURO = '(prefers-color-scheme: dark)';

function leerModo() {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === 'claro' || guardado === 'oscuro' || guardado === 'auto') return guardado;
  } catch {
    /* almacenamiento no disponible */
  }
  return 'auto';
}

/**
 * Modo de apariencia: 'auto' sigue al sistema, 'claro' y 'oscuro' lo fuerzan.
 * Aplica la clase .dark en <html> y actualiza el theme-color del navegador.
 */
export function useTema() {
  const [modo, setModo] = useState(leerModo);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, modo);
    } catch {
      /* almacenamiento no disponible */
    }

    const media = window.matchMedia(CONSULTA_OSCURO);

    function aplicar() {
      const oscuro = modo === 'oscuro' || (modo === 'auto' && media.matches);
      document.documentElement.classList.toggle('dark', oscuro);
      document.documentElement.style.colorScheme = oscuro ? 'dark' : 'light';
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', oscuro ? '#000000' : '#f2f2f7');
    }

    aplicar();

    if (modo !== 'auto') return undefined;
    media.addEventListener('change', aplicar);
    return () => media.removeEventListener('change', aplicar);
  }, [modo]);

  return { modo, setModo };
}
