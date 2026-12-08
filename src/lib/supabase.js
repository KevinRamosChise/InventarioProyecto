import { createClient } from '@supabase/supabase-js';

// Normaliza la URL por si se pega con /rest/v1/ o con una barra final.
const url = (import.meta.env.VITE_SUPABASE_URL ?? '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/rest\/v1$/, '');
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const configuracionSupabase = Boolean(url && anonKey);

if (!configuracionSupabase) {
  console.error(
    'Faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY. Copia .env.example a .env.local.',
  );
}

export const supabase = configuracionSupabase
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
