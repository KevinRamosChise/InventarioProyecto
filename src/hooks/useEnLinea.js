import { useEffect, useState } from 'react';

/** Detecta el estado de conectividad de la PWA para informar sin bloquear la vista. */
export function useEnLinea() {
  const [enLinea, setEnLinea] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    function actualizar() {
      setEnLinea(navigator.onLine);
    }
    window.addEventListener('online', actualizar);
    window.addEventListener('offline', actualizar);
    return () => {
      window.removeEventListener('online', actualizar);
      window.removeEventListener('offline', actualizar);
    };
  }, []);

  return enLinea;
}
