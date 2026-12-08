import { useEffect, useState } from 'react';

export function useInstalacionPWA() {
  const [evento, setEvento] = useState(null);
  const [instalada, setInstalada] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setInstalada(Boolean(standalone));

    function alPoderInstalar(e) {
      e.preventDefault();
      setEvento(e);
    }

    function alInstalar() {
      setInstalada(true);
      setEvento(null);
    }

    window.addEventListener('beforeinstallprompt', alPoderInstalar);
    window.addEventListener('appinstalled', alInstalar);
    return () => {
      window.removeEventListener('beforeinstallprompt', alPoderInstalar);
      window.removeEventListener('appinstalled', alInstalar);
    };
  }, []);

  async function instalar() {
    if (!evento) return false;
    await evento.prompt();
    const eleccion = await evento.userChoice;
    setEvento(null);
    return eleccion?.outcome === 'accepted';
  }

  return { puedeInstalar: Boolean(evento) && !instalada, instalar };
}
