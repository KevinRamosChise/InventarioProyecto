import { useEffect, useState } from 'react';
import InventarioApp from './componentes/InventarioApp.jsx';
import Login from './componentes/Login.jsx';
import { PantallaCargaInicial, PantallaConfiguracion } from './componentes/Estados.jsx';
import { configuracionSupabase, supabase } from './lib/supabase.js';

export default function App() {
  const [sesion, setSesion] = useState(undefined);

  useEffect(() => {
    if (!supabase) return undefined;

    let activo = true;
    supabase.auth.getSession().then(({ data }) => {
      if (activo) setSesion(data.session ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      if (activo) setSesion(nuevaSesion);
    });

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!configuracionSupabase) return <PantallaConfiguracion />;
  if (sesion === undefined) return <PantallaCargaInicial />;
  if (!sesion) return <Login />;

  return <InventarioApp sesion={sesion} />;
}
