import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { BannerError, Spinner } from './Estados.jsx';
import { IconoCandado, IconoInventario, IconoOjo } from './Iconos.jsx';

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
    <div className="relative flex min-h-dvh flex-col justify-center overflow-hidden bg-fondo px-5 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-abarrotes/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-descartables/15 blur-3xl"
      />

      <div className="animar-entrada relative mx-auto w-full max-w-sm">
        <div className="text-center">
          <div className="mx-auto flex h-[76px] w-[76px] items-center justify-center rounded-[22px] bg-gradient-to-br from-abarrotes to-descartables text-white shadow-[0_22px_50px_-20px_rgba(20,83,45,0.65)]">
            <IconoInventario className="h-9 w-9" />
          </div>
          <h1 className="mt-5 text-[34px] font-bold leading-none tracking-[-0.03em]">Inventario</h1>
          <p className="mt-2 text-[14px] text-texto-suave">Abarrotes y descartables en soles</p>
        </div>

        <form
          onSubmit={enviar}
          noValidate
          className="mt-8 space-y-4 rounded-[26px] bg-superficie p-5 shadow-[var(--shadow-elevada)] ring-1 ring-separador"
        >
          <div>
            <label htmlFor="correo" className="etiqueta-campo">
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
              className="campo mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="contrasena" className="etiqueta-campo">
              Contraseña
            </label>
            <div className="relative mt-1.5">
              <input
                id="contrasena"
                type={mostrarContrasena ? 'text' : 'password'}
                autoComplete="current-password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                placeholder="••••••••"
                className="campo pr-12"
              />
              <button
                type="button"
                onClick={() => setMostrarContrasena((v) => !v)}
                aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-texto-tenue transition active:scale-95"
              >
                <IconoOjo abierto={mostrarContrasena} className="h-5 w-5" />
              </button>
            </div>
          </div>

          {error && <BannerError mensaje={error} onCerrar={() => setError('')} />}

          <button
            type="submit"
            disabled={enviando}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-acento-boton px-4 text-[15px] font-semibold text-white shadow-lg shadow-abarrotes/20 transition active:scale-[0.99] disabled:opacity-60"
          >
            {enviando ? <Spinner className="h-5 w-5" /> : null}
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-[12px] leading-relaxed text-texto-tenue">
            <IconoCandado className="h-3.5 w-3.5 shrink-0" />
            <p>Acceso privado · Sin registro público</p>
          </div>
        </form>

        <p className="mt-6 text-center text-[11px] text-texto-tenue">
          Instalable en móvil y escritorio
        </p>
      </div>
    </div>
  );
}
