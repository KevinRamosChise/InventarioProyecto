import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { BannerError, Spinner } from './Estados.jsx';
import { IconoBolsa, IconoOjo } from './Iconos.jsx';

function traducirErrorAuth(error) {
  const mensaje = error?.message ?? '';
  if (/invalid login credentials/i.test(mensaje)) {
    return 'Correo o contraseña incorrectos.';
  }
  if (/email not confirmed/i.test(mensaje)) {
    return 'Tu correo todavía no está confirmado. Contacta al administrador.';
  }
  if (/too many requests|rate limit/i.test(mensaje)) {
    return 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(mensaje)) {
    return 'No hay conexión con el servidor. Revisa tu internet.';
  }
  return 'No se pudo iniciar sesión. Inténtalo de nuevo.';
}

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    if (enviando) return;

    if (!correo.trim() || !contrasena) {
      setError('Escribe tu correo y contraseña.');
      return;
    }

    setEnviando(true);
    setError('');
    const { error: errorAuth } = await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password: contrasena,
    });

    if (errorAuth) {
      setError(traducirErrorAuth(errorAuth));
      setEnviando(false);
    }
    // Si entra correctamente, App escucha el cambio de sesión y muestra la app.
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-gradient-to-br from-abarrotes via-abarrotes to-descartables px-5 py-10">
      <div className="mx-auto w-full max-w-sm">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur">
            <IconoBolsa className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">Inventario</h1>
          <p className="mt-1 text-sm text-white/75">Abarrotes y descartables · Soles (S/)</p>
        </div>

        <form
          onSubmit={enviar}
          noValidate
          className="mt-7 space-y-4 rounded-3xl bg-white p-5 shadow-2xl"
        >
          <div>
            <label htmlFor="correo" className="text-sm font-semibold text-slate-700">
              Correo
            </label>
            <input
              id="correo"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck="false"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="tucorreo@ejemplo.com"
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label htmlFor="contrasena" className="text-sm font-semibold text-slate-700">
              Contraseña
            </label>
            <div className="relative mt-1">
              <input
                id="contrasena"
                type={mostrarContrasena ? 'text' : 'password'}
                autoComplete="current-password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                placeholder="••••••••"
                className="min-h-12 w-full rounded-xl border border-slate-300 bg-white py-3 pl-3 pr-12 text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
              <button
                type="button"
                onClick={() => setMostrarContrasena((v) => !v)}
                aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center rounded-xl text-slate-500 hover:text-slate-800"
              >
                <IconoOjo abierto={mostrarContrasena} className="h-5 w-5" />
              </button>
            </div>
          </div>

          {error && <BannerError mensaje={error} onCerrar={() => setError('')} />}

          <button
            type="submit"
            disabled={enviando}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-abarrotes px-4 py-3 text-base font-semibold text-white shadow-lg shadow-abarrotes/20 transition active:scale-[0.99] disabled:opacity-60"
          >
            {enviando ? <Spinner className="h-5 w-5" /> : null}
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>

          <p className="text-center text-xs leading-relaxed text-slate-500">
            El registro público está deshabilitado.
            <br />
            Solicita tu usuario al administrador.
          </p>
        </form>

        <p className="mt-5 text-center text-[11px] text-white/60">
          Optimizado para celulares Android
        </p>
      </div>
    </div>
  );
}
