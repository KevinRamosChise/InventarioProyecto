# Inventario — Abarrotes y Descartables

Aplicación web de inventario pensada primero para celulares Android. Controla productos,
compras por pack, costo por unidad, precio de venta, ganancia y la variación del costo entre
compras. Toda la interfaz está en español y los montos en soles (`S/`).

- **Frontend:** React 19 + Vite 8 (JavaScript)
- **Estilos:** Tailwind CSS 4 con `@tailwindcss/vite`
- **Datos y autenticación:** Supabase (PostgreSQL + Auth) con `@supabase/supabase-js`
- **PWA:** `vite-plugin-pwa` (instalable en Android)
- **Pruebas:** Vitest
- **Hosting:** Vercel
- **CLI:** Supabase y Vercel como dependencias de desarrollo (`npx`, nunca globales)

---

## 1. Requisitos

| Herramienta | Versión usada | Verificar |
| --- | --- | --- |
| Node.js LTS | 26.14.0 (cualquier LTS ≥ 20.19 sirve) | `node -v` |
| npm | 11.21.3 | `npm -v` |
| Git | 2.56.0 | `git --version` |

Si falta Node.js en Windows:

```powershell
winget install OpenJS.NodeJS.LTS
```

Cierra y vuelve a abrir la terminal para que se actualice el `PATH`.

Las CLI de Supabase y Vercel **no se instalan globalmente**: ya están en
`devDependencies` y se ejecutan con `npx`.

```bash
npx supabase --version
npx vercel --version
```

---

## 2. Instalación del proyecto

```bash
cd C:\Users\USER\Desktop\ProyectoInventario
npm install
```

Copia las variables de entorno:

```powershell
Copy-Item .env.example .env.local
```

Edita `.env.local` con los datos de tu proyecto Supabase:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-publica
```

> **Seguridad:** usa únicamente la clave pública `anon` (o `publishable`). Nunca pongas la
> clave `service_role` ni secretos en el frontend ni en variables `VITE_*`: todo lo que empieza
> con `VITE_` termina en el navegador. `.env.local` está en `.gitignore`.

Levanta la app:

```bash
npm run dev
```

Abre `http://localhost:5173` en el navegador. Para probar desde tu celular en la misma red,
usa la URL “Network” que muestra Vite.

> Las variables `VITE_*` se insertan **al compilar**. Si ejecutas `npm run build` sin
> `.env.local`, el build solo contendrá la pantalla de configuración. Crea el archivo antes de
> compilar o deja que Vercel lo haga con sus propias variables.

---

## 3. Crear el proyecto en Supabase

1. Entra a <https://supabase.com/dashboard> y crea un **New project**.
   - Nombre: por ejemplo `inventario`.
   - Contraseña de base de datos: guárdala en un lugar seguro.
   - Región: la más cercana (por ejemplo, São Paulo para Perú).
2. Espera a que el proyecto termine de aprovisionarse.
3. Ve a **Project Settings → API** y copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** (o **publishable**) → `VITE_SUPABASE_ANON_KEY`
4. Pega ambos valores en `.env.local` y reinicia `npm run dev`.

### 3.1 Aplicar la migración

Las migraciones están en:

```
supabase/migrations/20261208000000_inventario_inicial.sql
supabase/migrations/20261209004802_categorias_productos.sql
```

**Opción A — Supabase CLI (recomendada)**

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

- `<project-ref>` aparece en la URL del dashboard: `https://supabase.com/dashboard/project/<project-ref>`.
- `supabase link` puede pedir la contraseña de la base de datos.
- `db push` aplica las migraciones pendientes.

**Opción B — SQL Editor**

1. Abre **SQL Editor → New query** en el dashboard.
2. Copia y pega todo el contenido de las migraciones **en orden** (primero
   `inventario_inicial`, después `categorias_productos`).
3. Pulsa **Run** en cada una.

Las migraciones crean:

- `productos`: `id` uuid, `inventario` (`abarrotes` | `descartables`), `nombre`, `detalle`,
  `categoria_id` (opcional), `creado_en`; único por `(inventario, nombre)`.
- `categorias`: `id` uuid, `inventario`, `nombre`, `creado_en`; único por inventario y nombre
  sin distinguir mayúsculas. Permite agrupar productos como **Servilletas**, **Papeles**,
  **Arroz** o **Bolsas**.
- `compras`: `id` uuid, `producto_id` con borrado en cascada, `fecha`,
  `unidades_por_pack` (> 0), `precio_pack` (> 0), `venta_unidad` (opcional, > 0 si se define),
  `venta_pack` (opcional, > 0 si se define), `creado_en`. Al menos uno de los dos precios de venta
  debe ir definido.
- RLS activado en las tres tablas, con acceso solo para el rol `authenticated`.
- El rol `anon` queda sin permisos.

### 3.2 Crear tu usuario (sin registro público)

1. Ve a **Authentication → Users**.
2. Pulsa **Add user → Create new user**.
3. Escribe tu correo y una contraseña segura.
4. Marca **Auto Confirm User** para poder iniciar sesión de inmediato.
5. Guarda. Con ese correo y contraseña entras a la app.

### 3.3 Desactivar el registro de nuevos usuarios

1. Ve a **Authentication → Sign In / Providers** (según la versión del dashboard, también
   aparece como **Authentication → Providers → Email** o **Auth settings**).
2. Desactiva **Allow new users to sign up** / **Enable sign ups**.
3. Guarda los cambios.
4. Opcional: desactiva también **Anonymous sign-ins**.

La app no tiene pantalla de registro; esta opción evita que alguien cree cuentas por la API.
Para dar acceso a otra persona, créale el usuario manualmente desde el dashboard.

---

## 4. Ejecutar en local

```bash
npm run dev
```

Flujo recomendado:

1. Inicia sesión.
2. Usa la navegación inferior: **Inventario**, **Resumen** o **Cuenta**.
3. En **Inventario**, elige la pestaña **Abarrotes/Varios** o **Descartables**.
4. Con **Nuevo**, registra un producto, su categoría (opcional) y su primera compra.
   Puedes crear una categoría nueva desde el mismo formulario.
5. Filtra con los chips de categoría (**Todas**, **Servilletas**, **Arroz**, etc.).
6. Toca un producto para ver su historial; usa **Editar producto** para cambiar su categoría.
7. Usa **Agregar compra**, **Editar** o **Eliminar** (siempre pide confirmación).
8. Busca por nombre o categoría con el campo superior.
9. En **Resumen** verás totales, distribución por inventario y categoría, ganancia estimada y
   alertas de precio.
10. En **Cuenta** cambia entre tema del sistema, claro u oscuro e instala la PWA.
11. Prueba la instalación desde Chrome en Android (menú → **Instalar aplicación**).

### Scripts disponibles

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build localmente |
| `npm test` | Ejecuta las pruebas con Vitest |
| `npm run test:watch` | Pruebas en modo vigilancia |
| `npm run icons` | Regenera los iconos PWA en `public/icons/` |

---

## 5. Pruebas

```bash
npm test
```

Hay 15 pruebas unitarias en `src/lib/calculos.test.js`:

- Servilletas Elite Verde: pack de 18 a `S/ 32.00` → costo `S/ 1.78`.
- Inca Kola 300 ml: pack de 12 a `S/ 27.60` → costo `S/ 2.30`; con venta `S/ 3.00`,
  ganancia `S/ 0.70` por unidad y `S/ 8.40` por pack.
- Servilletas de `S/ 30.00` a `S/ 32.00` (18 unidades) → subió `S/ 0.11` (`6.67%`).
- Umbral de `0.005`, primera compra, comparación por costo unitario (no por precio del pack),
  orden por fecha + `creado_en`, formato de soles y validación de números.

Los cálculos se hacen sin redondear y solo se redondean a 2 decimales al mostrarse.

---

## 6. Lógica de cálculo

Para cada compra:

```text
costo_unidad    = precio_pack / unidades_por_pack
```

El precio de venta puede definirse **por unidad**, **por pack** o **por ambos**. Cuando solo
se define uno, el otro se deriva:

- Si solo hay `venta_pack`: `venta_unidad = venta_pack / unidades_por_pack`
- Si solo hay `venta_unidad`: `venta_pack = venta_unidad * unidades_por_pack`

```text
ganancia_unidad = venta_unidad - costo_unidad
ganancia_pack   = venta_pack - precio_pack
```

Variación contra la compra anterior **del mismo producto** (orden por `fecha` y, si coincide,
por `creado_en`). Se compara el **costo por unidad**, nunca el precio del pack:

```text
diferencia = costo_actual - costo_anterior
porcentaje = diferencia / costo_anterior * 100
```

| Condición | Texto | Color |
| --- | --- | --- |
| `diferencia > 0.005` | `▲ Subió S/ X (Y%)` | Rojo |
| `diferencia < -0.005` | `▼ Bajó S/ X (Y%)` | Verde |
| En otro caso | `Sin cambio` | Gris |
| Primera compra | `Primer registro` | Gris |

Al agregar, editar o eliminar compras se vuelve a consultar Supabase y se recalculan todas las
variaciones. Si la ganancia por unidad es negativa, se muestra en rojo y con la advertencia
“Estás vendiendo a pérdida”.

---

## 7. Diseño

Rediseño inspirado en Apple Human Interface Guidelines, adaptado a una app de inventario:

- Mobile-first real: barra de navegación inferior fija (Inventario, Resumen, Cuenta), hojas
  modales desde abajo, áreas seguras de iOS/Android y botones de al menos 48 px.
- Escritorio: barra lateral fija, contenido centrado y tarjetas en dos columnas.
- Tipografía del sistema (SF Pro en Apple, Segoe UI/Roboto en el resto), jerarquías amplias y
  números tabulares para precios.
- Tokens semánticos de color con **modo claro, oscuro y automático** (persistido y aplicado antes
  del primer pintado para evitar destellos).
- Superficies blancas/grises suaves, esquinas de 14–26 px, sombras discretas y vidrio esmerilado
  en barras y hojas.
- Verde `#14532d` para **Abarrotes/Varios** y azul `#1e3a8a` para **Descartables**, con variantes
  legibles en modo oscuro.
- Animaciones cortas y respetuosas de `prefers-reduced-motion`.
- Estados de carga (esqueletos), lista vacía, sin resultados y errores con opción de reintentar.
- Confirmación obligatoria antes de eliminar productos o compras.
- PWA con manifest, iconos 192/512/maskable y actualización automática del service worker.

---

## 8. Subir el código a GitHub

El proyecto debe ser su propio repositorio (si la carpeta está dentro de otro repo, `git init`
aquí crea uno independiente):

```bash
git init
git add .
git commit -m "Inventario web para abarrotes y descartables"
git branch -M main
```

Crea un repositorio vacío en GitHub (sin README ni .gitignore) y luego:

```bash
git remote add origin https://github.com/TU-USUARIO/inventario.git
git push -u origin main
```

Comprueba antes de subir que `.env.local` no aparece en `git status` (debe estar ignorado).

---

## 9. Desplegar en Vercel

### Opción A — Dashboard (recomendada)

1. Entra a <https://vercel.com/new> e importa el repositorio de GitHub.
2. Framework preset: **Vite** (se detecta solo).
   - Build command: `npm run build`
   - Output directory: `dist`
3. En **Environment Variables** agrega, para Production, Preview y Development:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Pulsa **Deploy**.
5. Cuando termine, abre la URL `https://tu-proyecto.vercel.app` y prueba el inicio de sesión.

`vercel.json` ya incluye la reescritura de SPA para que las rutas funcionen al recargar.

### Opción B — Vercel CLI

```bash
npx vercel login
npx vercel link
npx vercel env add VITE_SUPABASE_URL production
npx vercel env add VITE_SUPABASE_ANON_KEY production
npx vercel --prod
```

Repite `vercel env add` para `preview` y `development` si quieres esos entornos.

> Las variables `VITE_*` se fijan en **tiempo de build**. Si cambias una, vuelve a desplegar.

### Instalar en Android

1. Abre la URL de Vercel en Chrome para Android.
2. Menú (⋮) → **Instalar aplicación** / **Agregar a pantalla principal**.
3. También aparece un aviso dentro de la app cuando Chrome lo permite.

---

## 10. Seguridad

- La app solo usa la clave pública `anon`/`publishable`. **Nunca** agregues `service_role`.
- RLS está activo: sin sesión, las tablas no son legibles ni escribibles.
- Las políticas permiten CRUD solo al rol `authenticated`. El registro público debe estar
  desactivado en Supabase y los usuarios se crean manualmente.
- No subas `.env.local` al repositorio (ya está en `.gitignore`).
- Si sospechas que una clave quedó expuesta, rota las claves en Supabase y actualiza Vercel.

---

## 11. Estructura del proyecto

```text
.
├─ public/
│  ├─ favicon.svg
│  └─ icons/                      # Iconos PWA generados
├─ scripts/
│  └─ generar-iconos.mjs
├─ src/
│  ├─ componentes/
│  │  ├─ BarraNavegacion.jsx      # Pestañas móviles + barra lateral
│  │  ├─ CalculoCompra.jsx        # Cálculo en vivo + aviso de pérdida
│  │  ├─ CamposCompra.jsx         # Fecha, unidades, precios
│  │  ├─ Confirmar.jsx
│  │  ├─ Cuenta.jsx               # Perfil, tema e instalación PWA
│  │  ├─ Estados.jsx              # Carga, vacío, error, configuración
│  │  ├─ EtiquetaVariacion.jsx    # ▲ / ▼ / Sin cambio
│  │  ├─ FormularioCompra.jsx
│  │  ├─ FormularioEditarProducto.jsx
│  │  ├─ FormularioProducto.jsx
│  │  ├─ InventarioApp.jsx        # Vistas, búsqueda, filtros, CRUD
│  │  ├─ Login.jsx
│  │  ├─ Modal.jsx
│  │  ├─ ProductoCard.jsx
│  │  ├─ Resumen.jsx              # Totales, categorías y alertas
│  │  ├─ SelectorCategoria.jsx    # Chips + creación de categoría
│  │  └─ Iconos.jsx
│  ├─ hooks/
│  │  ├─ useInstalacionPWA.js
│  │  └─ useTema.js               # Claro / oscuro / automático
│  ├─ lib/
│  │  ├─ calculos.js              # Lógica pura
│  │  ├─ calculos.test.js
│  │  ├─ datos.js                 # Consultas a Supabase
│  │  ├─ formato.js               # Soles, porcentajes, fechas
│  │  ├─ supabase.js
│  │  ├─ temas.js                 # Colores por inventario
│  │  └─ validacion.js
│  ├─ App.jsx                     # Sesión
│  ├─ index.css
│  └─ main.jsx
├─ supabase/
│  ├─ config.jsonc
│  └─ migrations/
│     └─ 20261208000000_inventario_inicial.sql
├─ .env.example
├─ .gitignore
├─ index.html
├─ package.json
├─ vercel.json
├─ vite.config.js
└─ vitest.config.js
```

---

## 12. Solución de problemas

| Síntoma | Causa / solución |
| --- | --- |
| “Falta configurar Supabase” | No existe `.env.local` o faltan las variables. Créalo desde `.env.example` y reinicia `npm run dev`. |
| Error de autenticación o 404 en `/auth/v1` | `VITE_SUPABASE_URL` debe ser solo `https://tu-proyecto.supabase.co`, sin `/rest/v1/` ni barra final. |
| “Correo o contraseña incorrectos” | Verifica el usuario en Supabase y que esté confirmado. |
| “Tu sesión venció” / error de permisos | Cierra sesión y vuelve a entrar; revisa que RLS y las políticas se aplicaron. |
| “Ya existe un producto con ese nombre” | El nombre es único dentro de cada inventario; usa otro o edita el existente. |
| La migración falla | Ejecuta la migración en un proyecto Supabase nuevo o revisa el error en el SQL Editor. |
| La PWA no se actualiza | Ciérrala por completo y vuelve a abrirla; el service worker usa `autoUpdate`. |
| Vercel muestra 404 al recargar | Confirma que `vercel.json` está en la raíz y que el output es `dist`. |
| Cambié las variables y no se reflejan | Vuelve a desplegar: Vite las inserta en tiempo de build. |

---

## 13. Checklist de publicación

- [ ] `npm test` pasa.
- [ ] `npm run build` genera `dist/` sin errores.
- [ ] Migración aplicada en Supabase.
- [ ] RLS activo en `productos`, `categorias` y `compras`.
- [ ] Usuario creado y confirmado.
- [ ] Registro público desactivado.
- [ ] Variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Vercel.
- [ ] `service_role` no aparece en el repositorio ni en Vercel.
- [ ] Login, alta de producto, compra, edición y eliminación probados en la URL publicada.
- [ ] PWA instalada y probada en Android.
