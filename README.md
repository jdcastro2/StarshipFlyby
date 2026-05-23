# Starship Flyby

Un Starship animado que cruza la pantalla cargando una bandera amarilla con tu próxima reunión de **Google Calendar**.

> Whimsical yet epic — corre como un widget en una pestaña del navegador, ideal para una segunda pantalla a las 11pm.

## Cómo se ve

- Fondo oscuro con starfield + glow azul de monitor
- Starship metálico con baldosas térmicas negras (heat tiles), aletas y plume de motor parpadeante
- Bandera amarilla en mástil ondeando con el título y el countdown (`Call with Jack · en 5 min`)
- Loop infinito horizontal, refresco cada 30s

## Dos modos

1. **Página web** (`/`) — la versión completa con starfield + glow de monitor. Ideal para una pestaña dedicada o una segunda pantalla.
2. **Widget de escritorio** (`/overlay` + Electron) — el Starship vuela por encima de **cualquier app** (Figma, navegador, terminal, incluso apps en fullscreen). Click-through total: tus clicks pasan a la app de abajo.

## Stack

- Next.js 16 (App Router) + React 19
- Tailwind CSS
- NextAuth.js v5 (Google OAuth, scope `calendar.readonly`)
- googleapis SDK
- framer-motion para el vuelo
- **Electron 33** para el overlay de escritorio (ventana transparente, always-on-top, click-through, visible-on-fullscreen)

## Setup

### 1. Crea credenciales OAuth en Google Cloud

1. Ve a https://console.cloud.google.com/apis/credentials
2. **Create credentials → OAuth client ID → Web application**
3. **Authorized JavaScript origins**: `http://localhost:3000`
4. **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`
5. En **APIs & Services → Library**, habilita **Google Calendar API**
6. En **OAuth consent screen**, añade tu correo como Test user (mientras la app esté en modo testing)

### 2. Configura las variables de entorno

Copia `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Llena los campos:

```env
AUTH_SECRET=...        # openssl rand -base64 32
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

### 3a. Modo web

```bash
npm install
npm run dev
```

Abre http://localhost:3000, conecta tu cuenta de Google y disfruta del Starship.

### 3b. Modo overlay de escritorio (Electron)

Levanta Next + Electron juntos con un solo comando:

```bash
npm run overlay
```

- Aparecerá un Starship volando **por encima de toda tu pantalla**, sin marco, transparente, click-through.
- Un ícono aparecerá en la **menu bar** de macOS — desde ahí: **Conectar Google Calendar…**, recargar, o salir.
- La primera vez la app abre una ventana de auth de Google; al terminar, el widget vuelve a click-through automáticamente.

Cuando el overlay esté en click-through:
- Tus clicks pasan a la app de abajo (Figma, Chrome, lo que sea).
- Si necesitas “capturarlo” para debuggear, usa el ítem **Capturar clicks** en la menu bar.

## Deploy en Vercel

```bash
vercel deploy
```

Cuando configures Vercel, recuerda:

- Añadir las variables `AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` en el proyecto.
- En Google Cloud, añadir la URL de producción a **Authorized redirect URIs**:
  `https://<tu-app>.vercel.app/api/auth/callback/google`

## Arquitectura

```
electron/
  main.js                           # Ventana transparente always-on-top + tray menu
  preload.js                        # Bridge IPC seguro (contextIsolation)

src/
  app/
    api/
      auth/[...nextauth]/route.ts   # Auth.js handlers
      next-meeting/route.ts         # Devuelve la próxima reunión (json)
    overlay/
      layout.tsx                    # Wrapper transparente
      page.tsx                      # SSR auth + monta <OverlayClient/>
    layout.tsx
    page.tsx                        # Versión web full (starfield + glow)
    globals.css
  components/
    Starship.tsx                    # SVG con casco metálico + tiles + bandera
    Starfield.tsx                   # Estrellas titilantes (seeded)
    Flyby.tsx                       # Loop horizontal + polling /api/next-meeting (modo web)
    OverlayClient.tsx               # Versión slim para Electron: sin starfield, IPC para click-through
    AuthBar.tsx                     # Botones server-action de sign in/out
  auth.ts                           # NextAuth config con refresh token
```

## Notas

- El scope `calendar.readonly` es de solo lectura. La app nunca crea ni modifica eventos.
- Eventos all-day se omiten — la bandera prioriza meetings con hora.
- La polling de 30s es liviana; Google Calendar devuelve `etag` para futuros incrementales.
