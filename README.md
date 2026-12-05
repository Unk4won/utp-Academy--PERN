# UTP Academia — React + Express + PostgreSQL

Migración del MPA «UTP Academia» (Taller de Programación) a React y Node/Express, ejecutándose sobre el esquema `academia` del proyecto de Base de Datos 2. La aplicación usa únicamente PostgreSQL.

> **Regla principal:** el trabajo de Base de Datos 2 no se modifica. Los scripts de `database/` son los de BD2 (copia literal), la aplicación nunca ejecuta DDL y `init-db` jamás opera sobre la base original `BaseUTP`.

## Requisitos

| Herramienta | Versión |
|---|---|
| Node.js | 24.14.1 (funciona desde 22) |
| PostgreSQL | 14 o superior, con el usuario y la contraseña a la mano |

## Instalación paso a paso (Windows, PowerShell)

1. **Descomprima** el proyecto y abra PowerShell en la carpeta `utp-academia`.
2. **Instale dependencias** (instala cliente y servidor mediante workspaces):
   ```powershell
   npm install
   ```
3. **Configure la conexión.** Copie el archivo de ejemplo y edite sus valores:
   ```powershell
   copy server\.env.example server\.env
   notepad server\.env
   ```
   Ajuste `DB_USER`, `DB_PASSWORD` y, si fuera necesario, `DB_HOST`/`DB_PORT`. Mantenga `DB_NAME=BaseUTP_demo`: es una base **propia de la demo**, distinta de la original `BaseUTP`.
4. **Cree la base de la demo** (ejecuta `database/01_esquema_datos.sql` y `database/02_objetos.sql`, sin modificarlos):
   ```powershell
   npm run db:init
   ```
   Si el esquema ya existe, el comando se detiene. Para reconstruirlo, indique la bandera de forma explícita:
   ```powershell
   npm run db:init -- --reiniciar
   ```
5. **Verifique las reglas y las pruebas:**
   ```powershell
   npm run verificar:reglas
   npm test
   ```
6. **Recursos multimedia.** Copie la carpeta `resources/` original del MPA (íconos, video, audio) en `client/public/resources/`.

## Ejecución

**Modo desarrollo** (dos terminales; recarga en caliente):
```powershell
npm run dev:server     # API en http://localhost:3000
npm run dev:client     # interfaz en http://localhost:5173 (proxy /api → 3000)
```

**Modo demo** (un solo proceso; Express sirve el cliente compilado):
```powershell
npm run build
npm start              # http://localhost:3000
```

## Comprobación contra el seed de BD2

Con la base recién inicializada:

- `GET /api/salud` → `{ "estado": "ok", ... }`.
- `GET /api/resumen/inscripciones` → 15 inscripciones activas e ingresos de S/ 3,560.00; PRG-101: 5, MKT-201: 3, PRG-201: 2, NEG-201: 2, IDI-101: 2, DIS-101: 1.
- `GET /api/secciones` → vacantes disponibles por sección: 27, 23, 23, 19, 37, 28, 33, 25.

## Estructura

```
utp-academia/
├─ client/     React + Vite (páginas, componentes, hooks, api, utils)
├─ server/     Express: módulos feature-first (rutas → controlador → servicio → repositorio)
├─ database/   Scripts de BD2 (intactos) + CHECKSUMS.txt + original/
└─ docs/       MANUAL_DE_FUNCIONES.md (generado) y su generador (docs/manual/)
```

Documentación de cada función, de dónde se llama y de las reglas del proyecto: [`docs/MANUAL_DE_FUNCIONES.md`](docs/MANUAL_DE_FUNCIONES.md). Se regenera con `npm run manual` y se contrasta con el código mediante `npm run verificar:manual`.

## Solución de problemas

| Síntoma | Causa y solución |
|---|---|
| `Faltan objetos de la base de datos...` | La base no tiene las vistas o procedimientos. Ejecute `npm run db:init` sobre la base de la demo. |
| `password authentication failed` | Revise `DB_USER` y `DB_PASSWORD` en `server/.env`. |
| `ECONNREFUSED` | PostgreSQL no está en ejecución o `DB_HOST`/`DB_PORT` son incorrectos. |
| `"BaseUTP" es una base protegida` | Intentó usar la base original. Cambie `DB_NAME` a `BaseUTP_demo`. |
| Las imágenes locales no cargan | Falta copiar `resources/` en `client/public/resources/`. |
