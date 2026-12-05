---
titulo: Manual de funciones — UTP Academia
generado: 2026-12-04
etiquetas: [utp-academia, manual, arquitectura]
---

# Manual de funciones — UTP Academia

> **Regla principal: el trabajo de Base de Datos 2 no se modifica.**
> La aplicación se adapta a la base de datos; la base de datos nunca se adapta a la aplicación.

Este documento se **genera** desde `docs/manual/*.mjs`. «Se llama desde» se deriva de «Llama a», nunca se escribe a mano. Inventario: 95 archivos, 330 funciones, 24 endpoints.

## Reglas sobre la base de datos

1. Los scripts de `database/` son copia literal del trabajo de BD2. Su única edición es comentar las palabras sueltas `DDL` y `DML` en `01_esquema_datos.sql`, sin efecto semántico; `database/original/` conserva la copia sin editar.
2. `database/CHECKSUMS.txt` guarda el SHA-256 de cada `.sql`; `vreg.verificarScriptsIntactos` falla si alguno cambia.
3. El código de `server/src` no ejecuta DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `GRANT`, `REVOKE`); `vreg.verificarSqlSoloDml` lo comprueba en cada prueba.
4. Las vistas y procedimientos (`v_vacantes_seccion`, `v_historial_academico`, `v_resumen_cursos`, `sp_inscribir_estudiante`, `sp_cerrar_seccion`) se invocan solo desde repositorios; nunca se redefinen. Si faltan, el servidor aborta e indica ejecutar `database/02_objetos.sql`.
5. `init-db` rechaza bases protegidas (`BaseUTP` por defecto) y exige `--reiniciar` para reconstruir un esquema existente. La demo usa una base propia (por ejemplo `BaseUTP_demo`).
6. Las reglas que la BD no impone (prerrequisitos, vigencia de sección, transiciones de estado) viven en servicios de la aplicación y no alteran ninguna restricción.

## Convenciones de código limpio

- Funciones de servidor ≤ 20 líneas y ≤ 3 parámetros (excepción documentada: `manejarErrores`, 4 por contrato de Express). Las fábricas de módulo (`crearServicio*`, `crearControlador*`, `crearRutas*`, `crearModulo*`, `construirModulos`) solo agrupan funciones anidadas cortas y no se miden como una sola función; en el cliente, hooks y componentes ≲ 40 líneas.
- Complejidad ciclomática ≤ 5 y profundidad de anidamiento ≤ 2 (ESLint: `complexity`, `max-depth`, `max-params`, `max-lines-per-function`).
- Sin banderas booleanas como parámetro; una función hace una sola cosa y su nombre es un verbo que lo declara.
- Reglas de negocio como funciones puras (sin I/O, sin reloj implícito): la fecha entra por parámetro.
- Errores por excepción tipificada; nunca códigos de retorno.
- Sin números ni textos mágicos: constantes con nombre en `shared/constantes.js`.
- Toda función con nombre se declara como `function nombre()`, de modo que `vman.extraerFuncionesDeclaradas` pueda compararla con este manual.
- Sin código muerto: una función sin invocador ni punto de entrada externo hace fallar la generación del manual.
- Comentarios solo donde la lógica es compleja; el nombre debe explicar el resto.

## Dependencias entre capas

- **Servidor:** ruta → controlador → servicio → repositorio → `baseDatos`. Un servicio puede llamar a servicios de otros módulos (inyectados), nunca a su repositorio.
- **Cliente:** página → componente / hook / api / util / data. Los componentes no llaman a la API; los hooks no llaman a la API (solo los hooks de página); `api` solo depende de `api/base`.

## Endpoints

| Ruta | Manejador | Consumidor en el cliente |
|---|---|---|
| `GET /api/salud` | `salud.ctrl.informarSalud` | — (comprobación manual) |
| `GET /api/categorias` | `catalogos.ctrl.listarCategorias` | Servicios |
| `GET /api/carreras` | `catalogos.ctrl.listarCarreras` | Registro |
| `GET /api/cursos` | `cursos.ctrl.listarCursos` | Servicios, Tabla |
| `GET /api/cursos/populares` | `cursos.ctrl.listarCursosPopulares` | Inicio |
| `GET /api/cursos/:id` | `cursos.ctrl.obtenerCurso` | Servicios (modal) |
| `GET /api/secciones` | `secciones.ctrl.listarSecciones` | Tabla |
| `GET /api/secciones/inscribibles` | `secciones.ctrl.listarSeccionesInscribibles` | Registro |
| `POST /api/secciones/:id/cerrar` | `secciones.ctrl.cerrarSeccion` | Tabla (panel de secciones) |
| `GET /api/estudiantes` | `estudiantes.ctrl.listarEstudiantes` | — (API completa, sin pantalla) |
| `GET /api/estudiantes/:id` | `estudiantes.ctrl.obtenerEstudiante` | Registro (editar) |
| `POST /api/estudiantes` | `estudiantes.ctrl.crearEstudiante` | — (se usa /api/registros) |
| `PUT /api/estudiantes/:id` | `estudiantes.ctrl.actualizarEstudiante` | Registro (editar) |
| `DELETE /api/estudiantes/:id` | `estudiantes.ctrl.eliminarEstudiante` | Registro |
| `GET /api/estudiantes/:id/historial` | `estudiantes.ctrl.obtenerHistorial` | — (API completa, sin pantalla) |
| `GET /api/inscripciones` | `inscripciones.ctrl.listarInscripciones` | Registro |
| `GET /api/inscripciones/:id` | `inscripciones.ctrl.obtenerInscripcion` | — (API completa, sin pantalla) |
| `POST /api/inscripciones` | `inscripciones.ctrl.crearInscripcion` | — (se usa /api/registros) |
| `PATCH /api/inscripciones/:id` | `inscripciones.ctrl.actualizarInscripcion` | Registro (cancelar) |
| `DELETE /api/inscripciones/:id` | `inscripciones.ctrl.eliminarInscripcion` | Registro |
| `POST /api/registros` | `registros.ctrl.registrar` | Registro |
| `POST /api/contactos` | `contactos.ctrl.crearContacto` | Contacto |
| `GET /api/contactos` | `contactos.ctrl.listarContactos` | — (API completa, sin pantalla) |
| `GET /api/resumen/inscripciones` | `resumen.ctrl.obtenerResumenInscripciones` | Tabla |

## Flujos por endpoint

### GET /api/salud
- `salud.ctrl.informarSalud`
  - `salud.svc.consultarSalud`
    - `salud.repo.comprobarConexion`
      - `bd.consultar`

### GET /api/categorias
- `catalogos.ctrl.listarCategorias`
  - `catalogos.svc.listarCategorias`
    - `catalogos.repo.listarCategorias`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`

### GET /api/carreras
- `catalogos.ctrl.listarCarreras`
  - `catalogos.svc.listarCarreras`
    - `catalogos.repo.listarCarreras`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`

### GET /api/cursos
- `cursos.ctrl.listarCursos`
  - `cursos.svc.listarCursos`
    - `cursos.repo.listarCursos`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`
    - `secciones.svc.listarSecciones`
      - `secciones.repo.listarSecciones`
        - `bd.consultar`
        - `mapeo.mapearFilas`
    - `cursos.svc.agruparSeccionesPorCurso`
    - `cursos.svc.adjuntarEstadoCatalogo`
      - `cursos.svc.derivarEstadoCatalogo`
        - `secciones.svc.estaVigente`
    - `reloj.obtenerFechaHoy`

### GET /api/cursos/populares
- `cursos.ctrl.listarCursosPopulares`
  - `cursos.svc.listarCursosPopulares`
    - `cursos.repo.listarCursosPorDemanda`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`

### GET /api/cursos/:id
- `cursos.ctrl.obtenerCurso`
  - `cursos.svc.obtenerCurso`
    - `cursos.svc.buscarCursoRequerido`
      - `cursos.repo.buscarCursoPorId`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `cursos.svc.listarPrerrequisitos`
      - `cursos.repo.listarPrerrequisitosDeCurso`
        - `bd.consultar`
        - `mapeo.mapearFilas`
    - `secciones.svc.listarSeccionesDeCurso`
      - `secciones.repo.listarSeccionesPorCurso`
        - `bd.consultar`
        - `mapeo.mapearFilas`
    - `cursos.svc.adjuntarEstadoCatalogo`
      - `cursos.svc.derivarEstadoCatalogo`
        - `secciones.svc.estaVigente`
    - `reloj.obtenerFechaHoy`

### GET /api/secciones
- `secciones.ctrl.listarSecciones`
  - `secciones.svc.listarSecciones`
    - `secciones.repo.listarSecciones`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`

### GET /api/secciones/inscribibles
- `secciones.ctrl.listarSeccionesInscribibles`
  - `secciones.svc.listarSeccionesInscribibles`
    - `secciones.repo.listarSecciones`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`
    - `secciones.svc.esInscribible`
      - `secciones.svc.estaVigente`
    - `reloj.obtenerFechaHoy`

### POST /api/secciones/:id/cerrar
- `secciones.ctrl.cerrarSeccion`
  - `secciones.svc.cerrarSeccion`
    - `secciones.svc.buscarSeccionRequerida`
      - `secciones.repo.buscarSeccionPorId`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `secciones.repo.invocarCerrarSeccion`
      - `bd.consultar`

### GET /api/estudiantes
- `estudiantes.ctrl.listarEstudiantes`
  - `estudiantes.svc.listarEstudiantes`
    - `estudiantes.repo.listarEstudiantes`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`

### GET /api/estudiantes/:id
- `estudiantes.ctrl.obtenerEstudiante`
  - `estudiantes.svc.obtenerEstudiante`
    - `estudiantes.svc.buscarEstudianteRequerido`
      - `estudiantes.repo.buscarEstudiantePorId`
        - `bd.consultar`
        - `mapeo.mapearFila`

### POST /api/estudiantes
- `estudiantes.ctrl.crearEstudiante`
  - `estudiantes.svc.crearEstudiante`
    - `estudiantes.svc.crearEstudianteEnContexto`
      - `estudiantes.repo.insertarEstudiante`
        - `bd.consultar`
        - `mapeo.mapearFila`

### PUT /api/estudiantes/:id
- `estudiantes.ctrl.actualizarEstudiante`
  - `estudiantes.svc.actualizarEstudiante`
    - `estudiantes.svc.buscarEstudianteRequerido`
      - `estudiantes.repo.buscarEstudiantePorId`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `estudiantes.repo.actualizarEstudiante`
      - `bd.consultar`
      - `mapeo.mapearFila`
        - `mapeo.aCamelCase`

### DELETE /api/estudiantes/:id
- `estudiantes.ctrl.eliminarEstudiante`
  - `estudiantes.svc.eliminarEstudiante`
    - `estudiantes.svc.buscarEstudianteRequerido`
      - `estudiantes.repo.buscarEstudiantePorId`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `estudiantes.repo.contarRegistrosDependientes`
      - `bd.consultar`
      - `mapeo.mapearFila`
        - `mapeo.aCamelCase`
    - `estudiantes.repo.eliminarEstudiante`
      - `bd.consultar`

### GET /api/estudiantes/:id/historial
- `estudiantes.ctrl.obtenerHistorial`
  - `estudiantes.svc.obtenerHistorial`
    - `estudiantes.svc.buscarEstudianteRequerido`
      - `estudiantes.repo.buscarEstudiantePorId`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `estudiantes.repo.listarHistorialAcademico`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`

### GET /api/inscripciones
- `inscripciones.ctrl.listarInscripciones`
  - `inscripciones.svc.listarInscripciones`
    - `inscripciones.repo.listarInscripciones`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`

### GET /api/inscripciones/:id
- `inscripciones.ctrl.obtenerInscripcion`
  - `inscripciones.svc.obtenerInscripcion`
    - `inscripciones.svc.buscarInscripcionRequerida`
      - `inscripciones.repo.buscarInscripcionPorId`
        - `bd.consultar`
        - `mapeo.mapearFila`

### POST /api/inscripciones
- `inscripciones.ctrl.crearInscripcion`
  - `inscripciones.svc.crearInscripcion`
    - `bd.enTransaccion`
      - `bd.ejecutarEnTransaccion`
        - `bd.crearEjecutor`
        - `bd.revertir`
    - `inscripciones.svc.inscribirEnContexto`
      - `estudiantes.svc.buscarEstudianteRequerido`
        - `estudiantes.repo.buscarEstudiantePorId`
      - `secciones.svc.buscarSeccionRequerida`
        - `secciones.repo.buscarSeccionPorId`
      - `secciones.svc.exigirSeccionVigente`
        - `secciones.svc.estaVigente`
        - `reloj.obtenerFechaHoy`
      - `cursos.svc.buscarCursoRequerido`
        - `cursos.repo.buscarCursoPorId`
      - `inscripciones.svc.verificarPrerrequisitos`
        - `cursos.svc.listarPrerrequisitos`
        - `inscripciones.repo.listarIdsCursoInscritos`
        - `inscripciones.svc.calcularPrerrequisitosFaltantes`
      - `inscripciones.repo.invocarInscribirEstudiante`
        - `bd.consultar`
      - `inscripciones.svc.buscarInscripcionRequerida`
        - `inscripciones.repo.buscarInscripcionPorId`

### PATCH /api/inscripciones/:id
- `inscripciones.ctrl.actualizarInscripcion`
  - `inscripciones.svc.actualizarInscripcion`
    - `inscripciones.svc.buscarInscripcionRequerida`
      - `inscripciones.repo.buscarInscripcionPorId`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `inscripciones.svc.esTransicionPermitida`
    - `inscripciones.repo.actualizarInscripcion`
      - `bd.consultar`
      - `mapeo.mapearFila`
        - `mapeo.aCamelCase`

### DELETE /api/inscripciones/:id
- `inscripciones.ctrl.eliminarInscripcion`
  - `inscripciones.svc.eliminarInscripcion`
    - `inscripciones.svc.buscarInscripcionRequerida`
      - `inscripciones.repo.buscarInscripcionPorId`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `inscripciones.repo.eliminarInscripcion`
      - `bd.consultar`

### POST /api/registros
- `registros.ctrl.registrar`
  - `registros.svc.registrar`
    - `bd.enTransaccion`
      - `bd.ejecutarEnTransaccion`
        - `bd.crearEjecutor`
        - `bd.revertir`
    - `estudiantes.svc.crearEstudianteEnContexto`
      - `estudiantes.repo.insertarEstudiante`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `registros.svc.cargarItemsDeSolicitud`
      - `secciones.svc.buscarSeccionRequerida`
        - `secciones.repo.buscarSeccionPorId`
      - `cursos.svc.listarPrerrequisitos`
        - `cursos.repo.listarPrerrequisitosDeCurso`
    - `registros.svc.ordenarPorPrerrequisitos`
    - `registros.svc.inscribirEnOrden`
      - `inscripciones.svc.inscribirEnContexto`
        - `estudiantes.svc.buscarEstudianteRequerido`
        - `secciones.svc.buscarSeccionRequerida`
        - `secciones.svc.exigirSeccionVigente`
        - `cursos.svc.buscarCursoRequerido`
        - `inscripciones.svc.verificarPrerrequisitos`
        - `inscripciones.repo.invocarInscribirEstudiante`
        - `inscripciones.svc.buscarInscripcionRequerida`

### POST /api/contactos
- `contactos.ctrl.crearContacto`
  - `contactos.svc.crearContacto`
    - `estudiantes.svc.obtenerIdPorCorreoSiExiste`
      - `estudiantes.repo.buscarIdPorCorreo`
        - `bd.consultar`
        - `mapeo.mapearFila`
    - `contactos.svc.componerMensaje`
    - `contactos.repo.insertarContacto`
      - `bd.consultar`
      - `mapeo.mapearFila`
        - `mapeo.aCamelCase`

### GET /api/contactos
- `contactos.ctrl.listarContactos`
  - `contactos.svc.listarContactos`
    - `contactos.repo.listarContactos`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`

### GET /api/resumen/inscripciones
- `resumen.ctrl.obtenerResumenInscripciones`
  - `resumen.svc.obtenerResumenInscripciones`
    - `resumen.repo.listarResumenPorCurso`
      - `bd.consultar`
      - `mapeo.mapearFilas`
        - `mapeo.mapearFila`
    - `resumen.svc.calcularResumen`
      - `resumen.svc.elegirCursoMasSolicitado`

## Inventario del servidor

### `server/src/modules/salud/salud.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasSalud(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `salud.ctrl.informarSalud`, `mwval.validarSolicitud`
- **Se llama desde:** `salud.mod.crearModuloSalud`

### `server/src/modules/salud/salud.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `informarSalud(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/salud`. Responde 200 con el estado de la API y de la BD.
- **Llama a:** `salud.svc.consultarSalud`
- **Se llama desde:** `salud.rutas.crearRutasSalud`, Express: GET /api/salud

#### `crearControladorSalud(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `salud.mod.crearModuloSalud`

### `server/src/modules/salud/salud.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioSalud(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, repositorio }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `salud.mod.crearModuloSalud`

#### `consultarSalud()`
- **Tipo:** función
- **Qué hace:** Devuelve `{ estado, baseDatos, hora }` tras comprobar la conexión.
- **Llama a:** `salud.repo.comprobarConexion`
- **Se llama desde:** `salud.ctrl.informarSalud`

### `server/src/modules/salud/salud.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.

#### `comprobarConexion(ejecutor)`
- **Tipo:** función
- **Qué hace:** Ejecuta `SELECT 1` para confirmar que la BD responde.
- **Llama a:** `bd.consultar`
- **Se llama desde:** `salud.svc.consultarSalud`

### `server/src/modules/salud/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloSalud(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `salud.svc.crearServicioSalud`, `salud.ctrl.crearControladorSalud`, `salud.rutas.crearRutasSalud`
- **Se llama desde:** `app.construirModulos`

### `server/src/modules/catalogos/catalogos.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasCatalogos(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `catalogos.ctrl.listarCategorias`, `catalogos.ctrl.listarCarreras`, `mwval.validarSolicitud`
- **Se llama desde:** `catalogos.mod.crearModuloCatalogos`

### `server/src/modules/catalogos/catalogos.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `listarCategorias(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/categorias`. Lista las categorías de curso.
- **Llama a:** `catalogos.svc.listarCategorias`
- **Se llama desde:** `catalogos.rutas.crearRutasCatalogos`, Express: GET /api/categorias

#### `listarCarreras(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/carreras`. Lista las carreras.
- **Llama a:** `catalogos.svc.listarCarreras`
- **Se llama desde:** `catalogos.rutas.crearRutasCatalogos`, Express: GET /api/carreras

#### `crearControladorCatalogos(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `catalogos.mod.crearModuloCatalogos`

### `server/src/modules/catalogos/catalogos.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioCatalogos(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, repositorio }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `catalogos.mod.crearModuloCatalogos`

#### `listarCategorias()`
- **Tipo:** función
- **Qué hace:** Lista las categorías de curso.
- **Llama a:** `catalogos.repo.listarCategorias`
- **Se llama desde:** `catalogos.ctrl.listarCategorias`

#### `listarCarreras()`
- **Tipo:** función
- **Qué hace:** Lista las carreras para el formulario de estudiantes.
- **Llama a:** `catalogos.repo.listarCarreras`
- **Se llama desde:** `catalogos.ctrl.listarCarreras`

### `server/src/modules/catalogos/catalogos.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.

#### `listarCategorias(ejecutor)`
- **Tipo:** función
- **Qué hace:** `SELECT` de `categoria` ordenado por nombre.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `catalogos.svc.listarCategorias`

#### `listarCarreras(ejecutor)`
- **Tipo:** función
- **Qué hace:** `SELECT` de `carrera` ordenado por nombre.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `catalogos.svc.listarCarreras`

### `server/src/modules/catalogos/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloCatalogos(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `catalogos.svc.crearServicioCatalogos`, `catalogos.ctrl.crearControladorCatalogos`, `catalogos.rutas.crearRutasCatalogos`
- **Se llama desde:** `app.construirModulos`

### `server/src/modules/cursos/cursos.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasCursos(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `cursos.ctrl.listarCursos`, `cursos.ctrl.listarCursosPopulares`, `cursos.ctrl.obtenerCurso`, `mwval.validarSolicitud`, `cursos.esq.limitePopulares`, `cursos.esq.idCurso`
- **Se llama desde:** `cursos.mod.crearModuloCursos`

### `server/src/modules/cursos/cursos.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `listarCursos(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/cursos`. Catálogo con estado derivado.
- **Llama a:** `cursos.svc.listarCursos`
- **Se llama desde:** `cursos.rutas.crearRutasCursos`, Express: GET /api/cursos

#### `listarCursosPopulares(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/cursos/populares`. Cursos más solicitados; admite `limite`.
- **Llama a:** `cursos.svc.listarCursosPopulares`
- **Se llama desde:** `cursos.rutas.crearRutasCursos`, Express: GET /api/cursos/populares

#### `obtenerCurso(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/cursos/:id`. Detalle con prerrequisitos y secciones.
- **Llama a:** `cursos.svc.obtenerCurso`
- **Se llama desde:** `cursos.rutas.crearRutasCursos`, Express: GET /api/cursos/:id

#### `crearControladorCursos(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `cursos.mod.crearModuloCursos`

### `server/src/modules/cursos/cursos.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioCursos(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, repositorio, servicioSecciones, obtenerFechaHoy }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `cursos.mod.crearModuloCursos`

#### `listarCursos()`
- **Tipo:** función
- **Qué hace:** Catálogo completo; a cada curso se le adjunta su estado de catálogo derivado de las secciones vigentes.
- **Llama a:** `cursos.repo.listarCursos`, `secciones.svc.listarSecciones`, `cursos.svc.agruparSeccionesPorCurso`, `cursos.svc.adjuntarEstadoCatalogo`, `reloj.obtenerFechaHoy`
- **Se llama desde:** `cursos.ctrl.listarCursos`

#### `listarCursosPopulares(limite)`
- **Tipo:** función
- **Qué hace:** Los cursos con más inscripciones activas.
- **Llama a:** `cursos.repo.listarCursosPorDemanda`
- **Se llama desde:** `cursos.ctrl.listarCursosPopulares`

#### `obtenerCurso(id)`
- **Tipo:** función
- **Qué hace:** Un curso con prerrequisitos, secciones (con vacantes) y estado de catálogo. Lanza ErrorNoEncontrado si no existe.
- **Llama a:** `cursos.svc.buscarCursoRequerido`, `cursos.svc.listarPrerrequisitos`, `secciones.svc.listarSeccionesDeCurso`, `cursos.svc.adjuntarEstadoCatalogo`, `reloj.obtenerFechaHoy`
- **Se llama desde:** `cursos.ctrl.obtenerCurso`

#### `buscarCursoRequerido(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Devuelve el curso o lanza ErrorNoEncontrado. Admite un contexto transaccional; lo usan otros módulos.
- **Llama a:** `cursos.repo.buscarCursoPorId`, `errores.ErrorNoEncontrado`
- **Se llama desde:** `cursos.svc.obtenerCurso`, `inscripciones.svc.inscribirEnContexto`

#### `listarPrerrequisitos(ejecutor, idCurso)`
- **Tipo:** función
- **Qué hace:** Cursos que se deben haber inscrito antes. Admite contexto transaccional.
- **Llama a:** `cursos.repo.listarPrerrequisitosDeCurso`
- **Se llama desde:** `cursos.svc.obtenerCurso`, `inscripciones.svc.verificarPrerrequisitos`, `registros.svc.cargarItemsDeSolicitud`

#### `agruparSeccionesPorCurso(secciones)`
- **Tipo:** función · pura
- **Qué hace:** Agrupa las secciones en un `Map` por `idCurso`.
- **Llama a:** —
- **Se llama desde:** `cursos.svc.listarCursos`

#### `derivarEstadoCatalogo(estadoCurso, secciones, hoy)`
- **Tipo:** función · pura
- **Qué hace:** Regla: `INACTIVO` si el curso lo está o no tiene secciones vigentes; `ACTIVO` si alguna ya inició; `PROXIMO_CICLO` si todas inician después de hoy. No se guarda en la BD.
- **Llama a:** `secciones.svc.estaVigente`
- **Se llama desde:** `cursos.svc.adjuntarEstadoCatalogo`

#### `adjuntarEstadoCatalogo(curso, secciones, hoy)`
- **Tipo:** función · pura
- **Qué hace:** Devuelve el curso con el campo `estadoCatalogo`.
- **Llama a:** `cursos.svc.derivarEstadoCatalogo`
- **Se llama desde:** `cursos.svc.listarCursos`, `cursos.svc.obtenerCurso`

### `server/src/modules/cursos/cursos.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.

#### `listarCursos(ejecutor)`
- **Tipo:** función
- **Qué hace:** Cursos con el nombre de su categoría (`curso` + `categoria`), solo lectura.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `cursos.svc.listarCursos`

#### `listarCursosPorDemanda(ejecutor, limite)`
- **Tipo:** función
- **Qué hace:** Cursos ordenados por inscripciones activas con la vista `v_resumen_cursos`; desempate alfabético por nombre.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `cursos.svc.listarCursosPopulares`

#### `buscarCursoPorId(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Un curso por id, o `undefined` si no existe.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `cursos.svc.buscarCursoRequerido`

#### `listarPrerrequisitosDeCurso(ejecutor, idCurso)`
- **Tipo:** función
- **Qué hace:** Cursos exigidos (`{ idCurso, codigo, nombre }`) desde `curso_prerrequisito`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `cursos.svc.listarPrerrequisitos`

### `server/src/modules/cursos/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloCursos(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `cursos.svc.crearServicioCursos`, `cursos.ctrl.crearControladorCursos`, `cursos.rutas.crearRutasCursos`
- **Se llama desde:** `app.construirModulos`

### `server/src/modules/cursos/cursos.schema.js`
Esquemas zod: validan y transforman la entrada.

#### `idCurso`
- **Tipo:** esquema
- **Qué hace:** Parámetro de ruta `:id` como entero positivo.
- **Llama a:** `val.idPositivo`
- **Se llama desde:** `cursos.rutas.crearRutasCursos`

#### `limitePopulares`
- **Tipo:** esquema
- **Qué hace:** Consulta `limite` (1 a 10, por defecto 3).
- **Llama a:** `val.enteroConDefecto`
- **Se llama desde:** `cursos.rutas.crearRutasCursos`

### `server/src/modules/secciones/secciones.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasSecciones(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `secciones.ctrl.listarSecciones`, `secciones.ctrl.listarSeccionesInscribibles`, `secciones.ctrl.cerrarSeccion`, `mwval.validarSolicitud`, `secciones.esq.idSeccion`
- **Se llama desde:** `secciones.mod.crearModuloSecciones`

### `server/src/modules/secciones/secciones.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `listarSecciones(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/secciones`. Todas las secciones con vacantes.
- **Llama a:** `secciones.svc.listarSecciones`
- **Se llama desde:** `secciones.rutas.crearRutasSecciones`, Express: GET /api/secciones

#### `listarSeccionesInscribibles(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/secciones/inscribibles`. Solo las inscribibles hoy.
- **Llama a:** `secciones.svc.listarSeccionesInscribibles`
- **Se llama desde:** `secciones.rutas.crearRutasSecciones`, Express: GET /api/secciones/inscribibles

#### `cerrarSeccion(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `POST /api/secciones/:id/cerrar`. Cierra la sección y devuelve su estado final.
- **Llama a:** `secciones.svc.cerrarSeccion`
- **Se llama desde:** `secciones.rutas.crearRutasSecciones`, Express: POST /api/secciones/:id/cerrar

#### `crearControladorSecciones(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `secciones.mod.crearModuloSecciones`

### `server/src/modules/secciones/secciones.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioSecciones(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, repositorio, obtenerFechaHoy }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `secciones.mod.crearModuloSecciones`

#### `listarSecciones()`
- **Tipo:** función
- **Qué hace:** Todas las secciones con vacantes disponibles.
- **Llama a:** `secciones.repo.listarSecciones`
- **Se llama desde:** `cursos.svc.listarCursos`, `secciones.ctrl.listarSecciones`

#### `listarSeccionesDeCurso(idCurso)`
- **Tipo:** función
- **Qué hace:** Secciones de un curso.
- **Llama a:** `secciones.repo.listarSeccionesPorCurso`
- **Se llama desde:** `cursos.svc.obtenerCurso`

#### `listarSeccionesInscribibles()`
- **Tipo:** función
- **Qué hace:** Secciones en las que hoy se puede inscribir (abiertas, vigentes y con vacantes).
- **Llama a:** `secciones.repo.listarSecciones`, `secciones.svc.esInscribible`, `reloj.obtenerFechaHoy`
- **Se llama desde:** `secciones.ctrl.listarSeccionesInscribibles`

#### `buscarSeccionRequerida(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Devuelve la sección o lanza ErrorNoEncontrado. Admite contexto transaccional; lo usan otros módulos.
- **Llama a:** `secciones.repo.buscarSeccionPorId`, `errores.ErrorNoEncontrado`
- **Se llama desde:** `secciones.svc.cerrarSeccion`, `inscripciones.svc.inscribirEnContexto`, `registros.svc.cargarItemsDeSolicitud`

#### `cerrarSeccion(id)`
- **Tipo:** función
- **Qué hace:** Verifica que exista, invoca `sp_cerrar_seccion` y devuelve la sección ya finalizada. Si el procedimiento rechaza (ya cerrada), el error llega como Conflicto.
- **Llama a:** `secciones.svc.buscarSeccionRequerida`, `secciones.repo.invocarCerrarSeccion`
- **Se llama desde:** `secciones.ctrl.cerrarSeccion`

#### `exigirSeccionVigente(seccion)`
- **Tipo:** función
- **Qué hace:** Lanza ErrorConflicto si la sección ya terminó o no está abierta. Regla de la app: la BD no valida fechas al inscribir.
- **Llama a:** `secciones.svc.estaVigente`, `reloj.obtenerFechaHoy`, `errores.ErrorConflicto`
- **Se llama desde:** `inscripciones.svc.inscribirEnContexto`

#### `estaVigente(seccion, hoy)`
- **Tipo:** función · pura
- **Qué hace:** Verdadero si el estado es `ABIERTA` y `fechaFin` no es anterior a hoy.
- **Llama a:** —
- **Se llama desde:** `cursos.svc.derivarEstadoCatalogo`, `secciones.svc.exigirSeccionVigente`, `secciones.svc.esInscribible`

#### `esInscribible(seccion, hoy)`
- **Tipo:** función · pura
- **Qué hace:** Verdadero si está vigente y tiene vacantes disponibles.
- **Llama a:** `secciones.svc.estaVigente`
- **Se llama desde:** `secciones.svc.listarSeccionesInscribibles`

### `server/src/modules/secciones/secciones.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.

#### `listarSecciones(ejecutor)`
- **Tipo:** función
- **Qué hace:** Lee `v_vacantes_seccion` unida a `seccion` para obtener `id_curso` y `fecha_fin`, que la vista no expone. La vista no se modifica.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `secciones.svc.listarSecciones`, `secciones.svc.listarSeccionesInscribibles`

#### `listarSeccionesPorCurso(ejecutor, idCurso)`
- **Tipo:** función
- **Qué hace:** Igual que `listarSecciones`, limitada a un curso.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `secciones.svc.listarSeccionesDeCurso`

#### `buscarSeccionPorId(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Una sección con sus vacantes, o `undefined`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `secciones.svc.buscarSeccionRequerida`

#### `invocarCerrarSeccion(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Ejecuta `CALL sp_cerrar_seccion(id)`. Es la única vía de cierre: la app no replica la regla.
- **Llama a:** `bd.consultar`
- **Se llama desde:** `secciones.svc.cerrarSeccion`

### `server/src/modules/secciones/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloSecciones(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `secciones.svc.crearServicioSecciones`, `secciones.ctrl.crearControladorSecciones`, `secciones.rutas.crearRutasSecciones`
- **Se llama desde:** `app.construirModulos`

### `server/src/modules/secciones/secciones.schema.js`
Esquemas zod: validan y transforman la entrada.

#### `idSeccion`
- **Tipo:** esquema
- **Qué hace:** Parámetro de ruta `:id` como entero positivo.
- **Llama a:** `val.idPositivo`
- **Se llama desde:** `secciones.rutas.crearRutasSecciones`

### `server/src/modules/estudiantes/estudiantes.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasEstudiantes(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `estudiantes.ctrl.listarEstudiantes`, `estudiantes.ctrl.obtenerEstudiante`, `estudiantes.ctrl.crearEstudiante`, `estudiantes.ctrl.actualizarEstudiante`, `estudiantes.ctrl.eliminarEstudiante`, `estudiantes.ctrl.obtenerHistorial`, `mwval.validarSolicitud`, `estudiantes.esq.idEstudiante`, `estudiantes.esq.crearEstudiante`, `estudiantes.esq.actualizarEstudiante`
- **Se llama desde:** `estudiantes.mod.crearModuloEstudiantes`

### `server/src/modules/estudiantes/estudiantes.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `listarEstudiantes(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/estudiantes`. Lista estudiantes.
- **Llama a:** `estudiantes.svc.listarEstudiantes`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`, Express: GET /api/estudiantes

#### `obtenerEstudiante(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/estudiantes/:id`. Un estudiante.
- **Llama a:** `estudiantes.svc.obtenerEstudiante`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`, Express: GET /api/estudiantes/:id

#### `crearEstudiante(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `POST /api/estudiantes`. Alta; responde 201.
- **Llama a:** `estudiantes.svc.crearEstudiante`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`, Express: POST /api/estudiantes

#### `actualizarEstudiante(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `PUT /api/estudiantes/:id`. Reemplaza los datos.
- **Llama a:** `estudiantes.svc.actualizarEstudiante`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`, Express: PUT /api/estudiantes/:id

#### `eliminarEstudiante(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `DELETE /api/estudiantes/:id`. Baja; responde 204 o 409 si tiene registros.
- **Llama a:** `estudiantes.svc.eliminarEstudiante`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`, Express: DELETE /api/estudiantes/:id

#### `obtenerHistorial(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/estudiantes/:id/historial`. Historial académico.
- **Llama a:** `estudiantes.svc.obtenerHistorial`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`, Express: GET /api/estudiantes/:id/historial

#### `crearControladorEstudiantes(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `estudiantes.mod.crearModuloEstudiantes`

### `server/src/modules/estudiantes/estudiantes.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioEstudiantes(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, repositorio }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `estudiantes.mod.crearModuloEstudiantes`

#### `listarEstudiantes()`
- **Tipo:** función
- **Qué hace:** Lista todos los estudiantes.
- **Llama a:** `estudiantes.repo.listarEstudiantes`
- **Se llama desde:** `estudiantes.ctrl.listarEstudiantes`

#### `obtenerEstudiante(id)`
- **Tipo:** función
- **Qué hace:** Un estudiante o ErrorNoEncontrado.
- **Llama a:** `estudiantes.svc.buscarEstudianteRequerido`
- **Se llama desde:** `estudiantes.ctrl.obtenerEstudiante`

#### `buscarEstudianteRequerido(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Devuelve el estudiante o lanza ErrorNoEncontrado. Admite contexto transaccional.
- **Llama a:** `estudiantes.repo.buscarEstudiantePorId`, `errores.ErrorNoEncontrado`
- **Se llama desde:** `estudiantes.svc.obtenerEstudiante`, `estudiantes.svc.actualizarEstudiante`, `estudiantes.svc.eliminarEstudiante`, `estudiantes.svc.obtenerHistorial`, `inscripciones.svc.inscribirEnContexto`

#### `crearEstudiante(datos)`
- **Tipo:** función
- **Qué hace:** Alta de un estudiante fuera de una transacción mayor.
- **Llama a:** `estudiantes.svc.crearEstudianteEnContexto`
- **Se llama desde:** `estudiantes.ctrl.crearEstudiante`

#### `crearEstudianteEnContexto(contexto, datos)`
- **Tipo:** función
- **Qué hace:** Alta usando el contexto recibido (el del registro compuesto o la compuerta simple).
- **Llama a:** `estudiantes.repo.insertarEstudiante`
- **Se llama desde:** `estudiantes.svc.crearEstudiante`, `registros.svc.registrar`

#### `actualizarEstudiante(id, datos)`
- **Tipo:** función
- **Qué hace:** Verifica que exista y reemplaza sus datos.
- **Llama a:** `estudiantes.svc.buscarEstudianteRequerido`, `estudiantes.repo.actualizarEstudiante`
- **Se llama desde:** `estudiantes.ctrl.actualizarEstudiante`

#### `eliminarEstudiante(id)`
- **Tipo:** función
- **Qué hace:** Si tiene inscripciones o contactos lanza ErrorConflicto con las cantidades; si no, lo elimina. No toca la BD más allá del `DELETE`.
- **Llama a:** `estudiantes.svc.buscarEstudianteRequerido`, `estudiantes.repo.contarRegistrosDependientes`, `errores.ErrorConflicto`, `estudiantes.repo.eliminarEstudiante`
- **Se llama desde:** `estudiantes.ctrl.eliminarEstudiante`

#### `obtenerHistorial(id)`
- **Tipo:** función
- **Qué hace:** Historial académico del estudiante desde la vista.
- **Llama a:** `estudiantes.svc.buscarEstudianteRequerido`, `estudiantes.repo.listarHistorialAcademico`
- **Se llama desde:** `estudiantes.ctrl.obtenerHistorial`

#### `obtenerIdPorCorreoSiExiste(correo)`
- **Tipo:** función
- **Qué hace:** Id del estudiante o `undefined`. El nombre declara que la ausencia es un resultado normal (el contacto es de un interesado aún no registrado).
- **Llama a:** `estudiantes.repo.buscarIdPorCorreo`
- **Se llama desde:** `contactos.svc.crearContacto`

### `server/src/modules/estudiantes/estudiantes.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.

#### `listarEstudiantes(ejecutor)`
- **Tipo:** función
- **Qué hace:** Estudiantes ordenados por apellidos (usa `idx_estudiante_apellido`).
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `estudiantes.svc.listarEstudiantes`

#### `buscarEstudiantePorId(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Un estudiante o `undefined`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `estudiantes.svc.buscarEstudianteRequerido`

#### `buscarIdPorCorreo(ejecutor, correo)`
- **Tipo:** función
- **Qué hace:** Id del estudiante con ese correo, o `undefined`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `estudiantes.svc.obtenerIdPorCorreoSiExiste`

#### `insertarEstudiante(ejecutor, datos)`
- **Tipo:** función
- **Qué hace:** `INSERT ... RETURNING` y devuelve la fila creada.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `estudiantes.svc.crearEstudianteEnContexto`

#### `actualizarEstudiante(ejecutor, id, datos)`
- **Tipo:** función
- **Qué hace:** `UPDATE ... RETURNING` y devuelve la fila.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `estudiantes.svc.actualizarEstudiante`

#### `eliminarEstudiante(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** `DELETE` por id.
- **Llama a:** `bd.consultar`
- **Se llama desde:** `estudiantes.svc.eliminarEstudiante`

#### `contarRegistrosDependientes(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Cuenta inscripciones y contactos que referencian al estudiante (sus FK no tienen `ON DELETE`).
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `estudiantes.svc.eliminarEstudiante`

#### `listarHistorialAcademico(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Filas de la vista `v_historial_academico` de un estudiante.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `estudiantes.svc.obtenerHistorial`

### `server/src/modules/estudiantes/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloEstudiantes(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `estudiantes.svc.crearServicioEstudiantes`, `estudiantes.ctrl.crearControladorEstudiantes`, `estudiantes.rutas.crearRutasEstudiantes`
- **Se llama desde:** `app.construirModulos`

### `server/src/modules/estudiantes/estudiantes.schema.js`
Esquemas zod: validan y transforman la entrada.

#### `camposEstudiante()`
- **Tipo:** función
- **Qué hace:** Forma zod común de un estudiante (DNI, nombres, apellidos, fecha, género, correo, teléfono, distrito, carrera, tipo, nivel). La reutilizan estudiantes y registros.
- **Llama a:** `val.dni`, `val.textoRequerido`, `val.textoOpcional`, `val.correo`, `val.telefono`, `val.codigoUtpOpcional`, `val.fechaPasada`, `val.enumerado`, `val.idPositivoOpcional`
- **Se llama desde:** `estudiantes.esq.crearEstudiante`, `estudiantes.esq.actualizarEstudiante`, `registros.esq.registro`

#### `exigirDatosUtp(datos, contexto)`
- **Tipo:** función · pura
- **Qué hace:** Si `tipoAlumno` es `ESTUDIANTE_UTP`, exige `codigoUtp` e `idCarrera` (adelanta `ck_est_utp` con un mensaje claro; la BD sigue siendo la última barrera).
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.crearEstudiante`, `estudiantes.esq.actualizarEstudiante`, `registros.esq.registro`

#### `idEstudiante`
- **Tipo:** esquema
- **Qué hace:** Parámetro de ruta `:id`.
- **Llama a:** `val.idPositivo`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`

#### `crearEstudiante`
- **Tipo:** esquema
- **Qué hace:** Cuerpo de alta de estudiante.
- **Llama a:** `estudiantes.esq.camposEstudiante`, `estudiantes.esq.exigirDatosUtp`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`

#### `actualizarEstudiante`
- **Tipo:** esquema
- **Qué hace:** Cuerpo de actualización completa (PUT).
- **Llama a:** `estudiantes.esq.camposEstudiante`, `estudiantes.esq.exigirDatosUtp`
- **Se llama desde:** `estudiantes.rutas.crearRutasEstudiantes`

### `server/src/modules/inscripciones/inscripciones.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasInscripciones(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `inscripciones.ctrl.listarInscripciones`, `inscripciones.ctrl.obtenerInscripcion`, `inscripciones.ctrl.crearInscripcion`, `inscripciones.ctrl.actualizarInscripcion`, `inscripciones.ctrl.eliminarInscripcion`, `mwval.validarSolicitud`, `inscripciones.esq.idInscripcion`, `inscripciones.esq.crearInscripcion`, `inscripciones.esq.actualizarInscripcion`
- **Se llama desde:** `inscripciones.mod.crearModuloInscripciones`

### `server/src/modules/inscripciones/inscripciones.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `listarInscripciones(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/inscripciones`. Lista inscripciones.
- **Llama a:** `inscripciones.svc.listarInscripciones`
- **Se llama desde:** `inscripciones.rutas.crearRutasInscripciones`, Express: GET /api/inscripciones

#### `obtenerInscripcion(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/inscripciones/:id`. Una inscripción con su conteo de notas.
- **Llama a:** `inscripciones.svc.obtenerInscripcion`
- **Se llama desde:** `inscripciones.rutas.crearRutasInscripciones`, Express: GET /api/inscripciones/:id

#### `crearInscripcion(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `POST /api/inscripciones`. Inscribe a un estudiante existente; responde 201.
- **Llama a:** `inscripciones.svc.crearInscripcion`
- **Se llama desde:** `inscripciones.rutas.crearRutasInscripciones`, Express: POST /api/inscripciones

#### `actualizarInscripcion(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `PATCH /api/inscripciones/:id`. Cambia estado o medio de pago.
- **Llama a:** `inscripciones.svc.actualizarInscripcion`
- **Se llama desde:** `inscripciones.rutas.crearRutasInscripciones`, Express: PATCH /api/inscripciones/:id

#### `eliminarInscripcion(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `DELETE /api/inscripciones/:id`. Elimina y avisa de las notas eliminadas.
- **Llama a:** `inscripciones.svc.eliminarInscripcion`
- **Se llama desde:** `inscripciones.rutas.crearRutasInscripciones`, Express: DELETE /api/inscripciones/:id

#### `crearControladorInscripciones(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `inscripciones.mod.crearModuloInscripciones`

### `server/src/modules/inscripciones/inscripciones.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioInscripciones(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, repositorio, servicioEstudiantes, servicioSecciones, servicioCursos }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `inscripciones.mod.crearModuloInscripciones`

#### `listarInscripciones()`
- **Tipo:** función
- **Qué hace:** Lista las inscripciones con datos de presentación.
- **Llama a:** `inscripciones.repo.listarInscripciones`
- **Se llama desde:** `inscripciones.ctrl.listarInscripciones`

#### `obtenerInscripcion(id)`
- **Tipo:** función
- **Qué hace:** Una inscripción o ErrorNoEncontrado.
- **Llama a:** `inscripciones.svc.buscarInscripcionRequerida`
- **Se llama desde:** `inscripciones.ctrl.obtenerInscripcion`

#### `buscarInscripcionRequerida(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Devuelve la inscripción o lanza ErrorNoEncontrado. Admite contexto transaccional.
- **Llama a:** `inscripciones.repo.buscarInscripcionPorId`, `errores.ErrorNoEncontrado`
- **Se llama desde:** `inscripciones.svc.obtenerInscripcion`, `inscripciones.svc.inscribirEnContexto`, `inscripciones.svc.actualizarInscripcion`, `inscripciones.svc.eliminarInscripcion`

#### `crearInscripcion(datos)`
- **Tipo:** función
- **Qué hace:** Inscribe a un estudiante existente en una sección dentro de una transacción.
- **Llama a:** `bd.enTransaccion`, `inscripciones.svc.inscribirEnContexto`
- **Se llama desde:** `inscripciones.ctrl.crearInscripcion`

#### `inscribirEnContexto(contexto, solicitud)`
- **Tipo:** función
- **Qué hace:** Núcleo de la inscripción: verifica estudiante y sección, vigencia, prerrequisitos; toma el monto del costo del curso; invoca `sp_inscribir_estudiante`; devuelve la inscripción creada.
- **Llama a:** `estudiantes.svc.buscarEstudianteRequerido`, `secciones.svc.buscarSeccionRequerida`, `secciones.svc.exigirSeccionVigente`, `cursos.svc.buscarCursoRequerido`, `inscripciones.svc.verificarPrerrequisitos`, `inscripciones.repo.invocarInscribirEstudiante`, `inscripciones.svc.buscarInscripcionRequerida`
- **Se llama desde:** `inscripciones.svc.crearInscripcion`, `registros.svc.inscribirEnOrden`

#### `verificarPrerrequisitos(contexto, idEstudiante, idCurso)`
- **Tipo:** función
- **Qué hace:** Lanza ErrorConflicto con los nombres de los cursos faltantes. El procedimiento de PostgreSQL no valida prerrequisitos; la regla vive aquí y no en la BD.
- **Llama a:** `cursos.svc.listarPrerrequisitos`, `inscripciones.repo.listarIdsCursoInscritos`, `inscripciones.svc.calcularPrerrequisitosFaltantes`, `errores.ErrorConflicto`
- **Se llama desde:** `inscripciones.svc.inscribirEnContexto`

#### `calcularPrerrequisitosFaltantes(requeridos, idsInscritos)`
- **Tipo:** función · pura
- **Qué hace:** Prerrequisitos cuyo curso no figura entre los inscritos.
- **Llama a:** —
- **Se llama desde:** `inscripciones.svc.verificarPrerrequisitos`

#### `actualizarInscripcion(id, cambios)`
- **Tipo:** función
- **Qué hace:** Verifica la transición de estado y actualiza `estado` o `medioPago`.
- **Llama a:** `inscripciones.svc.buscarInscripcionRequerida`, `inscripciones.svc.esTransicionPermitida`, `errores.ErrorConflicto`, `inscripciones.repo.actualizarInscripcion`
- **Se llama desde:** `inscripciones.ctrl.actualizarInscripcion`

#### `esTransicionPermitida(estadoActual, estadoNuevo)`
- **Tipo:** función · pura
- **Qué hace:** Permite `PENDIENTE→CONFIRMADA`, `PENDIENTE→CANCELADA` y `CONFIRMADA→CANCELADA`. `COMPLETADA` solo la asigna `sp_cerrar_seccion`; `CANCELADA` es final porque reactivarla eludiría el control de vacantes.
- **Llama a:** —
- **Se llama desde:** `inscripciones.svc.actualizarInscripcion`

#### `eliminarInscripcion(id)`
- **Tipo:** función
- **Qué hace:** Verifica que exista y la elimina; devuelve cuántas calificaciones se eliminaron en cascada.
- **Llama a:** `inscripciones.svc.buscarInscripcionRequerida`, `inscripciones.repo.eliminarInscripcion`
- **Se llama desde:** `inscripciones.ctrl.eliminarInscripcion`

### `server/src/modules/inscripciones/inscripciones.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.

#### `listarInscripciones(ejecutor)`
- **Tipo:** función
- **Qué hace:** Inscripciones con estudiante, curso y sección (JOIN de cuatro tablas).
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `inscripciones.svc.listarInscripciones`

#### `buscarInscripcionPorId(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** Una inscripción con `cantidadCalificaciones`, o `undefined`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `inscripciones.svc.buscarInscripcionRequerida`

#### `invocarInscribirEstudiante(ejecutor, datos)`
- **Tipo:** función
- **Qué hace:** Ejecuta `CALL sp_inscribir_estudiante(...)` con su parámetro INOUT y devuelve el id generado. El procedimiento valida sección abierta, duplicidad y vacantes con `FOR UPDATE`.
- **Llama a:** `bd.consultar`
- **Se llama desde:** `inscripciones.svc.inscribirEnContexto`

#### `actualizarInscripcion(ejecutor, id, cambios)`
- **Tipo:** función
- **Qué hace:** `UPDATE` de `estado` y/o `medio_pago`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `inscripciones.svc.actualizarInscripcion`

#### `eliminarInscripcion(ejecutor, id)`
- **Tipo:** función
- **Qué hace:** `DELETE`; la FK `fk_cal_ins` borra sus calificaciones en cascada.
- **Llama a:** `bd.consultar`
- **Se llama desde:** `inscripciones.svc.eliminarInscripcion`

#### `listarIdsCursoInscritos(ejecutor, idEstudiante)`
- **Tipo:** función
- **Qué hace:** Ids de los cursos en que el estudiante tiene inscripción distinta de `CANCELADA`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `inscripciones.svc.verificarPrerrequisitos`

### `server/src/modules/inscripciones/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloInscripciones(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `inscripciones.svc.crearServicioInscripciones`, `inscripciones.ctrl.crearControladorInscripciones`, `inscripciones.rutas.crearRutasInscripciones`
- **Se llama desde:** `app.construirModulos`

### `server/src/modules/inscripciones/inscripciones.schema.js`
Esquemas zod: validan y transforman la entrada.

#### `exigirAlgunCambio(datos)`
- **Tipo:** función · pura
- **Qué hace:** Rechaza un PATCH sin `estado` ni `medioPago`.
- **Llama a:** —
- **Se llama desde:** `inscripciones.esq.actualizarInscripcion`

#### `idInscripcion`
- **Tipo:** esquema
- **Qué hace:** Parámetro de ruta `:id`.
- **Llama a:** `val.idPositivo`
- **Se llama desde:** `inscripciones.rutas.crearRutasInscripciones`

#### `crearInscripcion`
- **Tipo:** esquema
- **Qué hace:** Cuerpo `{ idEstudiante, idSeccion, medioPago? }`; el monto no se acepta del cliente.
- **Llama a:** `val.idPositivo`, `val.enumeradoOpcional`
- **Se llama desde:** `inscripciones.rutas.crearRutasInscripciones`

#### `actualizarInscripcion`
- **Tipo:** esquema
- **Qué hace:** Cuerpo `{ estado?, medioPago? }` con al menos un campo.
- **Llama a:** `val.enumeradoOpcional`, `inscripciones.esq.exigirAlgunCambio`
- **Se llama desde:** `inscripciones.rutas.crearRutasInscripciones`

### `server/src/modules/registros/registros.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasRegistros(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `registros.ctrl.registrar`, `mwval.validarSolicitud`, `registros.esq.registro`
- **Se llama desde:** `registros.mod.crearModuloRegistros`

### `server/src/modules/registros/registros.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `registrar(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `POST /api/registros`. Crea estudiante e inscripciones de forma atómica; responde 201.
- **Llama a:** `registros.svc.registrar`
- **Se llama desde:** `registros.rutas.crearRutasRegistros`, Express: POST /api/registros

#### `crearControladorRegistros(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `registros.mod.crearModuloRegistros`

### `server/src/modules/registros/registros.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioRegistros(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, servicioEstudiantes, servicioInscripciones, servicioSecciones, servicioCursos }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `registros.mod.crearModuloRegistros`

#### `registrar(solicitud)`
- **Tipo:** función
- **Qué hace:** Caso de uso principal: en una sola transacción crea al estudiante y lo inscribe en todas las secciones. Si cualquiera falla, no queda nada.
- **Llama a:** `bd.enTransaccion`, `estudiantes.svc.crearEstudianteEnContexto`, `registros.svc.cargarItemsDeSolicitud`, `registros.svc.ordenarPorPrerrequisitos`, `registros.svc.inscribirEnOrden`
- **Se llama desde:** `registros.ctrl.registrar`

#### `cargarItemsDeSolicitud(contexto, idsSeccion)`
- **Tipo:** función
- **Qué hace:** Para cada sección pedida obtiene `{ idSeccion, idCurso, idsPrerrequisito }`.
- **Llama a:** `secciones.svc.buscarSeccionRequerida`, `cursos.svc.listarPrerrequisitos`
- **Se llama desde:** `registros.svc.registrar`

#### `ordenarPorPrerrequisitos(items)`
- **Tipo:** función · pura
- **Qué hace:** Ordena las secciones para que un curso pedido en la misma solicitud se inscriba antes que el que lo exige.
- **Llama a:** —
- **Se llama desde:** `registros.svc.registrar`

#### `inscribirEnOrden(contexto, idEstudiante, solicitud)`
- **Tipo:** función
- **Qué hace:** Inscribe secuencialmente según el orden calculado; devuelve las inscripciones creadas.
- **Llama a:** `inscripciones.svc.inscribirEnContexto`
- **Se llama desde:** `registros.svc.registrar`

### `server/src/modules/registros/registros.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.



### `server/src/modules/registros/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloRegistros(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `registros.svc.crearServicioRegistros`, `registros.ctrl.crearControladorRegistros`, `registros.rutas.crearRutasRegistros`
- **Se llama desde:** `app.construirModulos`

### `server/src/modules/registros/registros.schema.js`
Esquemas zod: validan y transforman la entrada.

#### `exigirSeccionesSinRepetir(datos)`
- **Tipo:** función · pura
- **Qué hace:** Rechaza una solicitud con la misma sección dos veces.
- **Llama a:** —
- **Se llama desde:** `registros.esq.registro`

#### `registro`
- **Tipo:** esquema
- **Qué hace:** Cuerpo `{ ...camposEstudiante, secciones: [idSeccion], medioPago? }` con al menos una sección.
- **Llama a:** `estudiantes.esq.camposEstudiante`, `estudiantes.esq.exigirDatosUtp`, `registros.esq.exigirSeccionesSinRepetir`, `val.idPositivo`, `val.enumeradoOpcional`
- **Se llama desde:** `registros.rutas.crearRutasRegistros`

### `server/src/modules/contactos/contactos.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasContactos(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `contactos.ctrl.crearContacto`, `contactos.ctrl.listarContactos`, `mwval.validarSolicitud`, `contactos.esq.crearContacto`
- **Se llama desde:** `contactos.mod.crearModuloContactos`

### `server/src/modules/contactos/contactos.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `crearContacto(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `POST /api/contactos`. Registra una consulta; responde 201.
- **Llama a:** `contactos.svc.crearContacto`
- **Se llama desde:** `contactos.rutas.crearRutasContactos`, Express: POST /api/contactos

#### `listarContactos(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/contactos`. Lista consultas.
- **Llama a:** `contactos.svc.listarContactos`
- **Se llama desde:** `contactos.rutas.crearRutasContactos`, Express: GET /api/contactos

#### `crearControladorContactos(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `contactos.mod.crearModuloContactos`

### `server/src/modules/contactos/contactos.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioContactos(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, repositorio, servicioEstudiantes }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `contactos.mod.crearModuloContactos`

#### `crearContacto(datos)`
- **Tipo:** función
- **Qué hace:** Registra la consulta; si el correo pertenece a un estudiante la vincula (`id_estudiante`); antepone el asunto al mensaje porque la tabla no tiene columna de asunto.
- **Llama a:** `estudiantes.svc.obtenerIdPorCorreoSiExiste`, `contactos.svc.componerMensaje`, `contactos.repo.insertarContacto`
- **Se llama desde:** `contactos.ctrl.crearContacto`

#### `componerMensaje(asunto, mensaje)`
- **Tipo:** función · pura
- **Qué hace:** Devuelve `[Asunto] mensaje`.
- **Llama a:** —
- **Se llama desde:** `contactos.svc.crearContacto`

#### `listarContactos()`
- **Tipo:** función
- **Qué hace:** Lista las consultas registradas.
- **Llama a:** `contactos.repo.listarContactos`
- **Se llama desde:** `contactos.ctrl.listarContactos`

### `server/src/modules/contactos/contactos.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.

#### `insertarContacto(ejecutor, contacto)`
- **Tipo:** función
- **Qué hace:** `INSERT` en `contacto` con `canal = 'WEB'` y `estado = 'NUEVO'`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFila`
- **Se llama desde:** `contactos.svc.crearContacto`

#### `listarContactos(ejecutor)`
- **Tipo:** función
- **Qué hace:** Contactos más recientes primero.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `contactos.svc.listarContactos`

### `server/src/modules/contactos/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloContactos(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `contactos.svc.crearServicioContactos`, `contactos.ctrl.crearControladorContactos`, `contactos.rutas.crearRutasContactos`
- **Se llama desde:** `app.construirModulos`

### `server/src/modules/contactos/contactos.schema.js`
Esquemas zod: validan y transforman la entrada.

#### `crearContacto`
- **Tipo:** esquema
- **Qué hace:** Cuerpo `{ nombreCompleto, correo, telefono?, asunto, mensaje (10–500), idCurso? }`.
- **Llama a:** `val.textoRequerido`, `val.correo`, `val.telefono`, `val.enumerado`, `val.textoEntre`, `val.idPositivoOpcional`
- **Se llama desde:** `contactos.rutas.crearRutasContactos`

### `server/src/modules/resumen/resumen.routes.js`
Asocia método y ruta con controlador; aplica validación.

#### `crearRutasResumen(controlador)`
- **Tipo:** función
- **Qué hace:** Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.
- **Llama a:** `resumen.ctrl.obtenerResumenInscripciones`, `mwval.validarSolicitud`
- **Se llama desde:** `resumen.mod.crearModuloResumen`

### `server/src/modules/resumen/resumen.controller.js`
Traduce HTTP a llamadas de servicio y el resultado a respuesta.

#### `obtenerResumenInscripciones(req, res)`
- **Tipo:** función
- **Qué hace:** Atiende `GET /api/resumen/inscripciones`. KPIs y conteo por curso.
- **Llama a:** `resumen.svc.obtenerResumenInscripciones`
- **Se llama desde:** `resumen.rutas.crearRutasResumen`, Express: GET /api/resumen/inscripciones

#### `crearControladorResumen(servicio)`
- **Tipo:** función
- **Qué hace:** Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.
- **Llama a:** —
- **Se llama desde:** `resumen.mod.crearModuloResumen`

### `server/src/modules/resumen/resumen.service.js`
Reglas de negocio y orquestación; sin HTTP ni SQL.

#### `crearServicioResumen(dependencias)`
- **Tipo:** función
- **Qué hace:** Fábrica del servicio. Recibe `{ baseDatos, repositorio }` y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).
- **Llama a:** —
- **Se llama desde:** `resumen.mod.crearModuloResumen`

#### `obtenerResumenInscripciones()`
- **Tipo:** función
- **Qué hace:** Devuelve `{ totalInscripciones, ingresosTotales, cursoMasSolicitado, porCurso }` a partir de la vista.
- **Llama a:** `resumen.repo.listarResumenPorCurso`, `resumen.svc.calcularResumen`
- **Se llama desde:** `resumen.ctrl.obtenerResumenInscripciones`

#### `calcularResumen(filas)`
- **Tipo:** función · pura
- **Qué hace:** Totales y lista por curso.
- **Llama a:** `resumen.svc.elegirCursoMasSolicitado`
- **Se llama desde:** `resumen.svc.obtenerResumenInscripciones`

#### `elegirCursoMasSolicitado(filas)`
- **Tipo:** función · pura
- **Qué hace:** Curso con más inscripciones; desempate alfabético; `null` si todas son cero.
- **Llama a:** —
- **Se llama desde:** `resumen.svc.calcularResumen`

### `server/src/modules/resumen/resumen.repository.js`
Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.

#### `listarResumenPorCurso(ejecutor)`
- **Tipo:** función
- **Qué hace:** Todas las filas de la vista `v_resumen_cursos`.
- **Llama a:** `bd.consultar`, `mapeo.mapearFilas`
- **Se llama desde:** `resumen.svc.obtenerResumenInscripciones`

### `server/src/modules/resumen/index.js`
Ensambla el módulo y devuelve `{ servicio, router }`.

#### `crearModuloResumen(dependencias)`
- **Tipo:** función
- **Qué hace:** Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.
- **Llama a:** `resumen.svc.crearServicioResumen`, `resumen.ctrl.crearControladorResumen`, `resumen.rutas.crearRutasResumen`
- **Se llama desde:** `app.construirModulos`

### `server/src/config/env.js`
Configuración validada desde variables de entorno.

#### `cargarArchivoEnv()`
- **Tipo:** función
- **Qué hace:** Carga `server/.env` con `process.loadEnvFile`. Si el archivo no existe continúa sin error: las variables pueden venir del sistema.
- **Llama a:** —
- **Se llama desde:** `env.cargarConfiguracion`

#### `leerConfiguracion(entorno)`
- **Tipo:** función · pura
- **Qué hace:** Valida con zod las variables requeridas (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SCHEMA`, `PORT`, `BD_PROTEGIDAS`, `RUTA_CLIENTE`) y devuelve un objeto congelado. Si falta o es inválida alguna, lanza un error que las enumera todas.
- **Llama a:** —
- **Se llama desde:** `env.cargarConfiguracion`, Pruebas unitarias

#### `cargarConfiguracion()`
- **Tipo:** función
- **Qué hace:** Punto de entrada de la configuración: carga el archivo `.env` y devuelve `leerConfiguracion(process.env)`.
- **Llama a:** `env.cargarArchivoEnv`, `env.leerConfiguracion`
- **Se llama desde:** `server.iniciarServidor`, `init.inicializarBaseDeDatos`

### `server/src/shared/reloj.js`
Fuente única de la fecha actual.

#### `obtenerFechaHoy()`
- **Tipo:** función
- **Qué hace:** Devuelve la fecha actual del servidor como `AAAA-MM-DD` (hora local). Se inyecta en los servicios para fijarla en las pruebas.
- **Llama a:** —
- **Se llama desde:** `val.fechaPasada`, `cursos.svc.listarCursos`, `cursos.svc.obtenerCurso`, `secciones.svc.listarSeccionesInscribibles`, `secciones.svc.exigirSeccionVigente`

### `server/src/db/pool.js`
Creación del pool de conexiones.

#### `crearParsersDeTipos()`
- **Tipo:** función · pura
- **Qué hace:** Construye el objeto `types` de `pg`: DATE → texto `AAAA-MM-DD` (evita el corrimiento por zona horaria al serializar), NUMERIC e INT8 → Number (evita cadenas en el JSON).
- **Llama a:** —
- **Se llama desde:** `pool.crearPool`

#### `crearPool(configuracionBd)`
- **Tipo:** función
- **Qué hace:** Crea el `Pool` con la opción de conexión `-c search_path=<esquema>`: cada conexión resuelve así las tablas y los procedimientos de `academia` (los cuerpos de `sp_*` usan nombres sin esquema).
- **Llama a:** `pool.crearParsersDeTipos`
- **Se llama desde:** `server.iniciarServidor`

### `server/src/db/baseDatos.js`
Compuerta de datos: ejecutor de consultas y transacciones.

#### `crearEjecutor(origen)`
- **Tipo:** función
- **Qué hace:** Envuelve un `Pool` o un cliente de `pg` en un ejecutor con el único método `consultar`. Es la abstracción que reciben los repositorios.
- **Llama a:** —
- **Se llama desde:** `bd.ejecutarEnTransaccion`, `bd.crearBaseDatos`, `init.inicializarBaseDeDatos`

#### `consultar(texto, valores)`
- **Tipo:** función
- **Qué hace:** Método del ejecutor: ejecuta una consulta parametrizada y devuelve solo el arreglo de filas. Es el único punto del servidor que habla con `pg`.
- **Llama a:** —
- **Se llama desde:** `esquema.listarObjetosFaltantes`, `salud.repo.comprobarConexion`, `catalogos.repo.listarCategorias`, `catalogos.repo.listarCarreras`, `cursos.repo.listarCursos`, `cursos.repo.listarCursosPorDemanda`, `cursos.repo.buscarCursoPorId`, `cursos.repo.listarPrerrequisitosDeCurso`, `secciones.repo.listarSecciones`, `secciones.repo.listarSeccionesPorCurso`, `secciones.repo.buscarSeccionPorId`, `secciones.repo.invocarCerrarSeccion`, `estudiantes.repo.listarEstudiantes`, `estudiantes.repo.buscarEstudiantePorId`, `estudiantes.repo.buscarIdPorCorreo`, `estudiantes.repo.insertarEstudiante`, `estudiantes.repo.actualizarEstudiante`, `estudiantes.repo.eliminarEstudiante`, `estudiantes.repo.contarRegistrosDependientes`, `estudiantes.repo.listarHistorialAcademico`, `inscripciones.repo.listarInscripciones`, `inscripciones.repo.buscarInscripcionPorId`, `inscripciones.repo.invocarInscribirEstudiante`, `inscripciones.repo.actualizarInscripcion`, `inscripciones.repo.eliminarInscripcion`, `inscripciones.repo.listarIdsCursoInscritos`, `contactos.repo.insertarContacto`, `contactos.repo.listarContactos`, `resumen.repo.listarResumenPorCurso`

#### `revertir(cliente)`
- **Tipo:** función
- **Qué hace:** Ejecuta ROLLBACK ignorando su propio fallo, para no ocultar el error original de la transacción.
- **Llama a:** —
- **Se llama desde:** `bd.ejecutarEnTransaccion`

#### `ejecutarEnTransaccion(pool, trabajo)`
- **Tipo:** función
- **Qué hace:** Toma un cliente, ejecuta BEGIN, corre `trabajo(contexto)`, hace COMMIT si termina bien o ROLLBACK si lanza, y libera el cliente en `finally`.
- **Llama a:** `bd.crearEjecutor`, `bd.revertir`
- **Se llama desde:** `bd.enTransaccion`

#### `enTransaccion(trabajo)`
- **Tipo:** función
- **Qué hace:** Método de `baseDatos`: abre una transacción con el pool y le entrega al `trabajo` un contexto con `consultar`.
- **Llama a:** `bd.ejecutarEnTransaccion`
- **Se llama desde:** `inscripciones.svc.crearInscripcion`, `registros.svc.registrar`

#### `crearBaseDatos(pool)`
- **Tipo:** función
- **Qué hace:** Devuelve la compuerta `baseDatos` con `consultar` (sin transacción) y `enTransaccion`.
- **Llama a:** `bd.crearEjecutor`
- **Se llama desde:** `app.construirModulos`, `server.verificarBaseDeDatos`

### `server/src/db/verificarEsquema.js`
Comprobación de solo lectura de los objetos que la app necesita.

#### `listarObjetosFaltantes(ejecutor)`
- **Tipo:** función
- **Qué hace:** Consulta el catálogo de PostgreSQL y devuelve los objetos requeridos que no existen: vistas `v_vacantes_seccion`, `v_historial_academico`, `v_resumen_cursos` y procedimientos `sp_inscribir_estudiante`, `sp_cerrar_seccion`. Solo lee; nunca los crea.
- **Llama a:** `bd.consultar`
- **Se llama desde:** `esquema.exigirEsquemaRequerido`

#### `exigirEsquemaRequerido(ejecutor)`
- **Tipo:** función
- **Qué hace:** Lanza un error descriptivo si faltan objetos e indica ejecutar `database/02_objetos.sql` en la base de la demo. La app nunca los crea por sí sola.
- **Llama a:** `esquema.listarObjetosFaltantes`
- **Se llama desde:** `server.verificarBaseDeDatos`, `init.inicializarBaseDeDatos`

### `server/src/shared/errors/errores.js`
Jerarquía de errores esperados con código HTTP.

#### `ErrorAplicacion(mensaje, estado, detalle)`
- **Tipo:** clase
- **Qué hace:** Clase base de los errores esperados: lleva el código HTTP (`estado`) y un `detalle` opcional.
- **Llama a:** —
- **Se llama desde:** `errores.ErrorNoEncontrado`, `errores.ErrorConflicto`, `errores.ErrorValidacion`, `errores.ErrorServicioNoDisponible`

#### `ErrorNoEncontrado(recurso, id)`
- **Tipo:** clase
- **Qué hace:** 404. «No existe <recurso> con id <id>».
- **Llama a:** `errores.ErrorAplicacion`
- **Se llama desde:** `mwnoenc.manejarRutaInexistente`, `cursos.svc.buscarCursoRequerido`, `secciones.svc.buscarSeccionRequerida`, `estudiantes.svc.buscarEstudianteRequerido`, `inscripciones.svc.buscarInscripcionRequerida`

#### `ErrorConflicto(mensaje, detalle)`
- **Tipo:** clase
- **Qué hace:** 409. Estado incompatible con la operación: duplicado, sin vacantes, con registros dependientes, prerrequisito faltante.
- **Llama a:** `errores.ErrorAplicacion`
- **Se llama desde:** `pgmap.traducirErrorPostgres`, `secciones.svc.exigirSeccionVigente`, `estudiantes.svc.eliminarEstudiante`, `inscripciones.svc.verificarPrerrequisitos`, `inscripciones.svc.actualizarInscripcion`

#### `ErrorValidacion(detalle)`
- **Tipo:** clase
- **Qué hace:** 422. Entrada inválida; `detalle` lista campo y mensaje.
- **Llama a:** `errores.ErrorAplicacion`
- **Se llama desde:** `pgmap.traducirErrorPostgres`, `mwval.validarSolicitud`

#### `ErrorServicioNoDisponible(mensaje)`
- **Tipo:** clase
- **Qué hace:** 503. La base de datos no está accesible.
- **Llama a:** `errores.ErrorAplicacion`
- **Se llama desde:** `pgmap.traducirErrorPostgres`

### `server/src/shared/pgErrorMapper.js`
Traducción de errores de PostgreSQL a errores de aplicación.

#### `buscarMensajeDeRestriccion(nombreRestriccion)`
- **Tipo:** función · pura
- **Qué hace:** Busca en un diccionario el mensaje legible de una restricción (por ejemplo `estudiante_dni_key` → «El DNI ya está registrado»). Devuelve `undefined` si no figura.
- **Llama a:** —
- **Se llama desde:** `pgmap.traducirErrorPostgres`

#### `esErrorDeConexion(error)`
- **Tipo:** función · pura
- **Qué hace:** Indica si el error corresponde a una conexión rechazada o perdida (`ECONNREFUSED`, SQLSTATE clase 08).
- **Llama a:** —
- **Se llama desde:** `pgmap.traducirErrorPostgres`

#### `traducirErrorPostgres(error)`
- **Tipo:** función · pura
- **Qué hace:** Convierte SQLSTATE en errores de aplicación: `23505` y `23503` → Conflicto, `23514` → Validación, `P0001` (RAISE de los procedimientos) → Conflicto con el mensaje del procedimiento, conexión → ServicioNoDisponible. Si no lo reconoce, devuelve el error intacto.
- **Llama a:** `pgmap.buscarMensajeDeRestriccion`, `pgmap.esErrorDeConexion`, `errores.ErrorConflicto`, `errores.ErrorValidacion`, `errores.ErrorServicioNoDisponible`
- **Se llama desde:** `mwerr.manejarErrores`

### `server/src/shared/middlewares/validarSolicitud.js`
Validación de cuerpo, parámetros y consulta con zod.

#### `describirIncidencias(incidencias)`
- **Tipo:** función · pura
- **Qué hace:** Convierte las incidencias de zod en una lista `{ campo, mensaje }`.
- **Llama a:** —
- **Se llama desde:** `mwval.validarSolicitud`

#### `validarSolicitud(esquemas)`
- **Tipo:** función
- **Qué hace:** Fábrica de middleware: valida `cuerpo`, `parametros` y `consulta` con los esquemas indicados y publica los valores ya transformados en `req.datos` (en Express 5 `req.query` es de solo lectura). Si falla lanza ErrorValidacion.
- **Llama a:** `mwval.describirIncidencias`, `errores.ErrorValidacion`
- **Se llama desde:** `salud.rutas.crearRutasSalud`, `catalogos.rutas.crearRutasCatalogos`, `cursos.rutas.crearRutasCursos`, `secciones.rutas.crearRutasSecciones`, `estudiantes.rutas.crearRutasEstudiantes`, `inscripciones.rutas.crearRutasInscripciones`, `registros.rutas.crearRutasRegistros`, `contactos.rutas.crearRutasContactos`, `resumen.rutas.crearRutasResumen`

### `server/src/shared/middlewares/rutaInexistente.js`
Respuesta 404 para rutas de API inexistentes.

#### `manejarRutaInexistente(req)`
- **Tipo:** función
- **Qué hace:** Lanza ErrorNoEncontrado para cualquier ruta `/api` no registrada.
- **Llama a:** `errores.ErrorNoEncontrado`
- **Se llama desde:** `app.montarManejoErrores`, Express: app.use('/api')

### `server/src/shared/middlewares/manejadorErrores.js`
Último middleware: convierte errores en respuestas JSON.

#### `construirCuerpoError(error)`
- **Tipo:** función · pura
- **Qué hace:** Arma el JSON `{ error: { mensaje, detalle } }` de la respuesta.
- **Llama a:** —
- **Se llama desde:** `mwerr.manejarErrores`

#### `registrarErrorInesperado(error, req)`
- **Tipo:** función
- **Qué hace:** Escribe en consola el error no previsto con método y ruta. Su contenido no se expone al cliente.
- **Llama a:** —
- **Se llama desde:** `mwerr.manejarErrores`

#### `manejarErrores(error, req, res, next)`
- **Tipo:** función
- **Qué hace:** Middleware final de Express: traduce el error de PostgreSQL, usa 500 genérico para lo inesperado y responde con el cuerpo estándar.
- **Llama a:** `pgmap.traducirErrorPostgres`, `mwerr.construirCuerpoError`, `mwerr.registrarErrorInesperado`
- **Se llama desde:** `app.montarManejoErrores`, Express: último middleware
- **Excepción a la convención:** Express exige exactamente 4 parámetros para reconocer un middleware de errores.

### `server/src/shared/middlewares/clienteEstatico.js`
Sirve el cliente compilado (modo demo de un solo proceso).

#### `crearClienteEstatico(rutaDist)`
- **Tipo:** función
- **Qué hace:** Devuelve el middleware que sirve los archivos compilados de `client/dist`.
- **Llama a:** —
- **Se llama desde:** `app.montarCliente`

#### `crearFallbackSpa(rutaIndice)`
- **Tipo:** función
- **Qué hace:** Devuelve el middleware que responde `index.html` a los GET que no son `/api`, para que React Router resuelva rutas como `/registro`.
- **Llama a:** —
- **Se llama desde:** `app.montarCliente`

### `server/src/shared/validacion.js`
Constructores de esquemas zod reutilizables.

#### `textoRequerido(maximo)`
- **Tipo:** función · pura
- **Qué hace:** Texto con `trim`, no vacío y de longitud máxima `maximo`.
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.camposEstudiante`, `contactos.esq.crearContacto`

#### `textoOpcional(maximo)`
- **Tipo:** función · pura
- **Qué hace:** Texto con `trim`; la cadena vacía o ausente pasa a `null` (evita violar UNIQUE con `''` en `codigo_utp`).
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.camposEstudiante`

#### `textoEntre(minimo, maximo)`
- **Tipo:** función · pura
- **Qué hace:** Texto con `trim` y longitud entre ambos límites.
- **Llama a:** —
- **Se llama desde:** `contactos.esq.crearContacto`

#### `correo()`
- **Tipo:** función · pura
- **Qué hace:** Correo con `trim`, a minúsculas, formato válido y máximo 120 caracteres (la unicidad de la BD distingue mayúsculas).
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.camposEstudiante`, `contactos.esq.crearContacto`

#### `dni()`
- **Tipo:** función · pura
- **Qué hace:** Exactamente 8 dígitos (refleja `ck_est_dni`).
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.camposEstudiante`

#### `telefono()`
- **Tipo:** función · pura
- **Qué hace:** 9 dígitos; vacío → `null`.
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.camposEstudiante`, `contactos.esq.crearContacto`

#### `codigoUtpOpcional()`
- **Tipo:** función · pura
- **Qué hace:** Letra U + 8 dígitos, convertido a mayúsculas; vacío → `null`.
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.camposEstudiante`

#### `fechaPasada()`
- **Tipo:** función
- **Qué hace:** Fecha `AAAA-MM-DD` anterior a hoy (refleja `ck_est_nac`).
- **Llama a:** `reloj.obtenerFechaHoy`
- **Se llama desde:** `estudiantes.esq.camposEstudiante`

#### `idPositivo()`
- **Tipo:** función · pura
- **Qué hace:** Entero positivo; acepta texto numérico (parámetros de ruta).
- **Llama a:** —
- **Se llama desde:** `cursos.esq.idCurso`, `secciones.esq.idSeccion`, `estudiantes.esq.idEstudiante`, `inscripciones.esq.idInscripcion`, `inscripciones.esq.crearInscripcion`, `registros.esq.registro`

#### `idPositivoOpcional()`
- **Tipo:** función · pura
- **Qué hace:** Igual que `idPositivo`, pero ausente o vacío → `null`.
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.camposEstudiante`, `contactos.esq.crearContacto`

#### `enteroConDefecto(minimo, maximo, defecto)`
- **Tipo:** función · pura
- **Qué hace:** Entero acotado con valor por defecto (por ejemplo, el límite de cursos populares).
- **Llama a:** —
- **Se llama desde:** `cursos.esq.limitePopulares`

#### `enumerado(valores)`
- **Tipo:** función · pura
- **Qué hace:** Valor de una lista cerrada; usa las mismas listas que los `CHECK ... IN` de la BD.
- **Llama a:** —
- **Se llama desde:** `estudiantes.esq.camposEstudiante`, `contactos.esq.crearContacto`

#### `enumeradoOpcional(valores)`
- **Tipo:** función · pura
- **Qué hace:** Igual que `enumerado`, pero ausente o vacío → `null`.
- **Llama a:** —
- **Se llama desde:** `inscripciones.esq.crearInscripcion`, `inscripciones.esq.actualizarInscripcion`, `registros.esq.registro`

### `server/src/shared/mapeo.js`
Conversión de filas de la BD (snake_case) a objetos de dominio (camelCase).

#### `aCamelCase(nombre)`
- **Tipo:** función · pura
- **Qué hace:** `id_curso` → `idCurso`.
- **Llama a:** —
- **Se llama desde:** `mapeo.mapearFila`

#### `mapearFila(fila)`
- **Tipo:** función · pura
- **Qué hace:** Devuelve una copia de la fila con todas las claves en camelCase; si la fila es `undefined` devuelve `undefined`.
- **Llama a:** `mapeo.aCamelCase`
- **Se llama desde:** `mapeo.mapearFilas`, `cursos.repo.buscarCursoPorId`, `secciones.repo.buscarSeccionPorId`, `estudiantes.repo.buscarEstudiantePorId`, `estudiantes.repo.buscarIdPorCorreo`, `estudiantes.repo.insertarEstudiante`, `estudiantes.repo.actualizarEstudiante`, `estudiantes.repo.contarRegistrosDependientes`, `inscripciones.repo.buscarInscripcionPorId`, `inscripciones.repo.actualizarInscripcion`, `contactos.repo.insertarContacto`

#### `mapearFilas(filas)`
- **Tipo:** función · pura
- **Qué hace:** Aplica `mapearFila` a cada fila.
- **Llama a:** `mapeo.mapearFila`
- **Se llama desde:** `catalogos.repo.listarCategorias`, `catalogos.repo.listarCarreras`, `cursos.repo.listarCursos`, `cursos.repo.listarCursosPorDemanda`, `cursos.repo.listarPrerrequisitosDeCurso`, `secciones.repo.listarSecciones`, `secciones.repo.listarSeccionesPorCurso`, `estudiantes.repo.listarEstudiantes`, `estudiantes.repo.listarHistorialAcademico`, `inscripciones.repo.listarInscripciones`, `inscripciones.repo.listarIdsCursoInscritos`, `contactos.repo.listarContactos`, `resumen.repo.listarResumenPorCurso`

### `server/src/app.js`
Raíz de composición: construye la aplicación Express sin ponerla a escuchar.

#### `construirModulos(pool)`
- **Tipo:** función
- **Qué hace:** Crea `baseDatos` y el reloj y ensambla cada módulo con sus dependencias explícitas. Es el único lugar donde los módulos se conectan entre sí.
- **Llama a:** `bd.crearBaseDatos`, `salud.mod.crearModuloSalud`, `catalogos.mod.crearModuloCatalogos`, `cursos.mod.crearModuloCursos`, `secciones.mod.crearModuloSecciones`, `estudiantes.mod.crearModuloEstudiantes`, `inscripciones.mod.crearModuloInscripciones`, `registros.mod.crearModuloRegistros`, `contactos.mod.crearModuloContactos`, `resumen.mod.crearModuloResumen`
- **Se llama desde:** `app.construirApp`

#### `montarRutasApi(app, modulos)`
- **Tipo:** función
- **Qué hace:** Monta el parser JSON y cada router bajo `/api/...`.
- **Llama a:** —
- **Se llama desde:** `app.construirApp`

#### `montarCliente(app, rutaCliente)`
- **Tipo:** función
- **Qué hace:** Si existe `client/dist`, sirve el cliente compilado y el fallback SPA (modo demo, un solo proceso).
- **Llama a:** `mwcli.crearClienteEstatico`, `mwcli.crearFallbackSpa`
- **Se llama desde:** `app.construirApp`

#### `montarManejoErrores(app)`
- **Tipo:** función
- **Qué hace:** Registra, al final de la cadena, la ruta `/api` inexistente y el manejador de errores.
- **Llama a:** `mwnoenc.manejarRutaInexistente`, `mwerr.manejarErrores`
- **Se llama desde:** `app.construirApp`

#### `construirApp(opciones)`
- **Tipo:** función
- **Qué hace:** Construye la aplicación Express sin escuchar (permite probarla en un puerto efímero). `opciones` = `{ pool, rutaCliente }`.
- **Llama a:** `app.construirModulos`, `app.montarRutasApi`, `app.montarCliente`, `app.montarManejoErrores`
- **Se llama desde:** `server.iniciarServidor`

### `server/src/server.js`
Arranque del proceso.

#### `verificarBaseDeDatos(pool)`
- **Tipo:** función
- **Qué hace:** Al arrancar comprueba la conexión y la presencia de los objetos requeridos; aborta con instrucciones si faltan. Falla rápido en lugar de en la primera petición.
- **Llama a:** `bd.crearBaseDatos`, `esquema.exigirEsquemaRequerido`
- **Se llama desde:** `server.iniciarServidor`

#### `apagarConGracia(servidor, pool)`
- **Tipo:** función
- **Qué hace:** Ante SIGINT/SIGTERM deja de aceptar conexiones y cierra el pool antes de terminar.
- **Llama a:** —
- **Se llama desde:** `server.iniciarServidor`, Señales SIGINT y SIGTERM

#### `iniciarServidor()`
- **Tipo:** función
- **Qué hace:** Secuencia de arranque: configuración → pool → verificación de BD → app → `listen`.
- **Llama a:** `env.cargarConfiguracion`, `pool.crearPool`, `server.verificarBaseDeDatos`, `app.construirApp`, `server.apagarConGracia`
- **Se llama desde:** Ejecución de `node src/server.js`

## Inventario de herramientas y scripts

### `server/scripts/init-db.js`
Crea la base de la demo a partir de `database/*.sql` sin modificarlos.

#### `interpretarArgumentos(argv)`
- **Tipo:** función · pura
- **Qué hace:** Lee la bandera `--reiniciar` de la línea de comandos.
- **Llama a:** —
- **Se llama desde:** `init.inicializarBaseDeDatos`

#### `escaparIdentificador(nombre)`
- **Tipo:** función · pura
- **Qué hace:** Valida que el nombre de BD solo tenga letras, dígitos y guion bajo y lo devuelve entre comillas dobles; si no, lanza error.
- **Llama a:** —
- **Se llama desde:** `init.asegurarBaseExiste`

#### `validarDestinoSeguro(nombreBd, basesProtegidas)`
- **Tipo:** función · pura
- **Qué hace:** Regla principal: aborta si el destino es una base protegida (por defecto `BaseUTP`, la original de BD2). Ninguna bandera la omite.
- **Llama a:** —
- **Se llama desde:** `init.inicializarBaseDeDatos`

#### `abrirCliente(configuracion, nombreBd)`
- **Tipo:** función
- **Qué hace:** Abre un cliente `pg` hacia la base indicada: la de mantenimiento para crear, la de la demo para cargar.
- **Llama a:** —
- **Se llama desde:** `init.inicializarBaseDeDatos`

#### `existeBase(cliente, nombreBd)`
- **Tipo:** función
- **Qué hace:** Consulta `pg_database` para saber si la base ya existe.
- **Llama a:** —
- **Se llama desde:** `init.asegurarBaseExiste`

#### `asegurarBaseExiste(cliente, nombreBd)`
- **Tipo:** función
- **Qué hace:** Crea la base nueva de la demo si no existe. Es el único `CREATE` del servidor y recae sobre una base propia de la app.
- **Llama a:** `init.existeBase`, `init.escaparIdentificador`
- **Se llama desde:** `init.inicializarBaseDeDatos`

#### `existeEsquema(cliente)`
- **Tipo:** función
- **Qué hace:** Indica si el esquema `academia` ya existe en la base destino.
- **Llama a:** —
- **Se llama desde:** `init.inicializarBaseDeDatos`

#### `exigirReinicioExplicito(existe, reiniciar)`
- **Tipo:** función · pura
- **Qué hace:** Si el esquema ya existe y no se pasó `--reiniciar`, aborta para no borrar los datos de la demo sin aviso.
- **Llama a:** —
- **Se llama desde:** `init.inicializarBaseDeDatos`

#### `leerScriptsSql(directorio)`
- **Tipo:** función
- **Qué hace:** Lee `database/01_*.sql` y `02_*.sql` en orden y devuelve `{ nombre, contenido }`. Solo lectura de archivos.
- **Llama a:** —
- **Se llama desde:** `init.inicializarBaseDeDatos`

#### `ejecutarScripts(cliente, scripts)`
- **Tipo:** función
- **Qué hace:** Ejecuta cada script como un lote (protocolo simple de `pg`), sin modificar su contenido.
- **Llama a:** —
- **Se llama desde:** `init.inicializarBaseDeDatos`

#### `inicializarBaseDeDatos(argv)`
- **Tipo:** función
- **Qué hace:** Orquesta: argumentos → configuración → validación de destino → crear base si falta → exigir reinicio explícito → ejecutar scripts → verificar objetos.
- **Llama a:** `init.interpretarArgumentos`, `env.cargarConfiguracion`, `init.validarDestinoSeguro`, `init.abrirCliente`, `init.asegurarBaseExiste`, `init.existeEsquema`, `init.exigirReinicioExplicito`, `init.leerScriptsSql`, `init.ejecutarScripts`, `bd.crearEjecutor`, `esquema.exigirEsquemaRequerido`
- **Se llama desde:** npm run db:init

### `server/scripts/verificar-reglas.js`
Hace cumplir por código las reglas sobre la base de datos.

#### `listarArchivosJs(directorio)`
- **Tipo:** función
- **Qué hace:** Recorre un directorio y devuelve los `.js` y `.jsx`.
- **Llama a:** —
- **Se llama desde:** `vreg.verificarSqlSoloDml`

#### `buscarSqlProhibido(contenido)`
- **Tipo:** función · pura
- **Qué hace:** Detecta DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `GRANT`, `REVOKE`) en el código de la aplicación.
- **Llama a:** —
- **Se llama desde:** `vreg.verificarSqlSoloDml`

#### `verificarSqlSoloDml(directorioSrc)`
- **Tipo:** función
- **Qué hace:** Falla si algún archivo de `server/src` contiene DDL. `scripts/init-db.js` queda fuera: es el único autorizado y solo ejecuta los `.sql` de `database/`.
- **Llama a:** `vreg.listarArchivosJs`, `vreg.buscarSqlProhibido`
- **Se llama desde:** `vreg.ejecutarVerificaciones`

#### `calcularHash(rutaArchivo)`
- **Tipo:** función
- **Qué hace:** SHA-256 del contenido de un archivo.
- **Llama a:** —
- **Se llama desde:** `vreg.verificarScriptsIntactos`

#### `verificarScriptsIntactos(directorioDb)`
- **Tipo:** función
- **Qué hace:** Compara el hash de cada `.sql` de `database/` con `database/CHECKSUMS.txt`. Cualquier cambio en el trabajo de BD2 hace fallar la verificación.
- **Llama a:** `vreg.calcularHash`
- **Se llama desde:** `vreg.ejecutarVerificaciones`

#### `ejecutarVerificaciones()`
- **Tipo:** función
- **Qué hace:** Corre todas las verificaciones de reglas y termina con código distinto de cero si alguna falla.
- **Llama a:** `vreg.verificarSqlSoloDml`, `vreg.verificarScriptsIntactos`
- **Se llama desde:** npm run verificar:reglas, npm test

### `server/scripts/verificar-manual.js`
Compara las funciones declaradas en el código con el manual.

#### `extraerFuncionesDeclaradas(contenido)`
- **Tipo:** función · pura
- **Qué hace:** Extrae los nombres de `function nombre(` declarados en un archivo (convención: toda función con nombre es una declaración).
- **Llama a:** —
- **Se llama desde:** `vman.verificarManual`

#### `leerInventarioDelManual(textoManual)`
- **Tipo:** función · pura
- **Qué hace:** Interpreta `MANUAL_DE_FUNCIONES.md` y devuelve, por archivo, sus funciones y tipo; ignora esquemas y clases, que no son declaraciones `function`.
- **Llama a:** —
- **Se llama desde:** `vman.verificarManual`

#### `compararInventarios(enCodigo, enManual)`
- **Tipo:** función · pura
- **Qué hace:** Devuelve las funciones sin documentar y las documentadas que ya no existen.
- **Llama a:** —
- **Se llama desde:** `vman.verificarManual`

#### `verificarManual(raiz)`
- **Tipo:** función
- **Qué hace:** Para cada archivo del inventario lee el código, extrae sus funciones y las compara con el manual. Falla si divergen.
- **Llama a:** `vman.leerInventarioDelManual`, `vman.extraerFuncionesDeclaradas`, `vman.compararInventarios`
- **Se llama desde:** npm run verificar:manual, npm test

## Inventario del cliente

### `client/src/utils/validadores.js`
Validadores de campo reutilizables (sin estado).

#### `validarRequerido(valor)`
- **Tipo:** función · pura
- **Qué hace:** Devuelve mensaje si el valor está vacío tras `trim`; si no, cadena vacía.
- **Llama a:** —
- **Se llama desde:** `c.reglas.crearReglasRegistro`, `c.reglas.crearReglasContacto`

#### `validarDni(valor)`
- **Tipo:** función · pura
- **Qué hace:** Exige 8 dígitos (espejo de `ck_est_dni`).
- **Llama a:** —
- **Se llama desde:** `c.reglas.crearReglasRegistro`

#### `validarCorreo(valor)`
- **Tipo:** función · pura
- **Qué hace:** Exige formato de correo válido.
- **Llama a:** —
- **Se llama desde:** `c.reglas.crearReglasRegistro`, `c.reglas.crearReglasContacto`

#### `validarTelefono(valor)`
- **Tipo:** función · pura
- **Qué hace:** Opcional; si existe exige 9 dígitos.
- **Llama a:** —
- **Se llama desde:** `c.reglas.crearReglasRegistro`, `c.reglas.crearReglasContacto`

#### `validarCodigoUtp(valor)`
- **Tipo:** función · pura
- **Qué hace:** Opcional; si existe exige U + 8 dígitos.
- **Llama a:** —
- **Se llama desde:** `c.reglas.crearReglasRegistro`

#### `validarFechaPasada(valor, hoy)`
- **Tipo:** función · pura
- **Qué hace:** Exige fecha anterior a `hoy`.
- **Llama a:** —
- **Se llama desde:** `c.reglas.crearReglasRegistro`

#### `validarLongitud(valor, minimo, maximo)`
- **Tipo:** función · pura
- **Qué hace:** Exige longitud dentro del rango.
- **Llama a:** —
- **Se llama desde:** `c.reglas.crearReglasContacto`

### `client/src/utils/reglas.js`
Mapa campo → validador de cada formulario.

#### `crearReglasRegistro(hoy)`
- **Tipo:** función · pura
- **Qué hace:** Reglas del formulario de estudiante; adelantan en el cliente las del servidor (que sigue siendo la autoridad).
- **Llama a:** `c.validadores.validarRequerido`, `c.validadores.validarDni`, `c.validadores.validarCorreo`, `c.validadores.validarTelefono`, `c.validadores.validarCodigoUtp`, `c.validadores.validarFechaPasada`
- **Se llama desde:** `c.componentes.FormularioEstudiante`

#### `crearReglasContacto()`
- **Tipo:** función · pura
- **Qué hace:** Reglas del formulario de contacto.
- **Llama a:** `c.validadores.validarRequerido`, `c.validadores.validarCorreo`, `c.validadores.validarTelefono`, `c.validadores.validarLongitud`
- **Se llama desde:** `c.componentes.FormularioContacto`

### `client/src/utils/etiquetas.js`
Textos de presentación de estados y enumerados.

#### `etiquetarEstadoCatalogo(estado)`
- **Tipo:** función · pura
- **Qué hace:** `ACTIVO`/`PROXIMO_CICLO`/`INACTIVO` → texto para la insignia.
- **Llama a:** —
- **Se llama desde:** `c.componentes.TarjetaCurso`, `c.componentes.TablaCursos`

#### `etiquetarEstadoInscripcion(estado)`
- **Tipo:** función · pura
- **Qué hace:** Estado de inscripción → texto.
- **Llama a:** —
- **Se llama desde:** `c.componentes.ItemInscripcion`

### `client/src/utils/formato.js`
Formato de montos y fechas.

#### `formatearMoneda(monto)`
- **Tipo:** función · pura
- **Qué hace:** `S/ 1,234.50`.
- **Llama a:** —
- **Se llama desde:** `c.componentes.TarjetaCurso`, `c.componentes.ModalCurso`, `c.componentes.TablaCursos`, `c.componentes.SelectorSecciones`, `c.componentes.ItemInscripcion`

#### `formatearFecha(fechaIso)`
- **Tipo:** función · pura
- **Qué hace:** `AAAA-MM-DD` → `DD/MM/AAAA` sin pasar por `Date` (evita corrimiento de zona horaria).
- **Llama a:** —
- **Se llama desde:** `c.csv.exportarInscripcionesCsv`, `c.componentes.ModalCurso`, `c.componentes.PanelSecciones`, `c.componentes.SelectorSecciones`

### `client/src/utils/csv.js`
Exportación a CSV.

#### `escaparCelda(valor)`
- **Tipo:** función · pura
- **Qué hace:** Escapa comillas y separadores de una celda.
- **Llama a:** —
- **Se llama desde:** `c.csv.construirCsv`

#### `construirCsv(encabezados, filas)`
- **Tipo:** función · pura
- **Qué hace:** Une encabezados y filas en texto CSV.
- **Llama a:** `c.csv.escaparCelda`
- **Se llama desde:** `c.csv.exportarInscripcionesCsv`

#### `exportarInscripcionesCsv(inscripciones)`
- **Tipo:** función
- **Qué hace:** Genera y descarga el CSV de inscripciones.
- **Llama a:** `c.csv.construirCsv`, `c.formato.formatearFecha`
- **Se llama desde:** `c.paginas.useTabla`

### `client/src/utils/saludo.js`
Saludo según la hora.

#### `obtenerSaludo(hora)`
- **Tipo:** función · pura
- **Qué hace:** Buenos días / tardes / noches según la hora.
- **Llama a:** —
- **Se llama desde:** `c.componentes.SaludoPersonalizado`

### `client/src/utils/calculos.js`
Cálculos de presentación.

#### `calcularPorcentaje(parte, total)`
- **Tipo:** función · pura
- **Qué hace:** Porcentaje entero; 0 si el total es 0.
- **Llama a:** —
- **Se llama desde:** `c.componentes.GraficoBarras`, `c.componentes.PanelSecciones`

### `client/src/utils/tabla.js`
Filtros del catálogo.

#### `filtrarCursos(cursos, texto)`
- **Tipo:** función · pura
- **Qué hace:** Filtra por código, nombre, categoría o nivel, sin distinguir mayúsculas.
- **Llama a:** —
- **Se llama desde:** `c.useBuscadorTabla.useBuscadorTabla`

#### `filtrarPorCategoria(cursos, idCategoria)`
- **Tipo:** función · pura
- **Qué hace:** Filtra por categoría; `null` devuelve todos.
- **Llama a:** —
- **Se llama desde:** `c.useBuscadorTabla.useBuscadorTabla`

### `client/src/utils/solicitudes.js`
Construye los cuerpos que espera la API.

#### `construirDatosEstudiante(valores)`
- **Tipo:** función · pura
- **Qué hace:** Convierte los valores del formulario al cuerpo de estudiante (vacíos → `null`).
- **Llama a:** —
- **Se llama desde:** `c.solicitudes.construirSolicitudRegistro`, `c.paginas.useRegistro`

#### `construirSolicitudRegistro(valores, idsSeccion)`
- **Tipo:** función · pura
- **Qué hace:** Cuerpo de `POST /api/registros`.
- **Llama a:** `c.solicitudes.construirDatosEstudiante`
- **Se llama desde:** `c.paginas.useRegistro`

#### `construirValoresFormulario(estudiante)`
- **Tipo:** función · pura
- **Qué hace:** Convierte los `null` de un estudiante en cadenas vacías para precargar el formulario de edición.
- **Llama a:** —
- **Se llama desde:** `c.componentes.FormularioEstudiante`

### `client/src/data/cursosMeta.js`
Metadatos visuales por código de curso (imagen, icono); no están en la BD.

#### `obtenerMetaCurso(codigo)`
- **Tipo:** función · pura
- **Qué hace:** Devuelve imagen y temario del curso o valores por defecto (no están en la BD).
- **Llama a:** —
- **Se llama desde:** `c.componentes.TarjetaCurso`, `c.componentes.ModalCurso`

### `client/src/api/base.js`
Cliente HTTP único sobre `fetch`.

#### `ErrorApi(mensaje, estado, detalle)`
- **Tipo:** clase
- **Qué hace:** Error con código HTTP y detalle de campos.
- **Llama a:** —
- **Se llama desde:** `c.apiBase.interpretarRespuesta`, `c.apiBase.solicitar`

#### `construirUrl(ruta)`
- **Tipo:** función · pura
- **Qué hace:** Antepone `/api` a la ruta (la consulta, si existe, ya va en la ruta).
- **Llama a:** —
- **Se llama desde:** `c.apiBase.solicitar`

#### `interpretarRespuesta(respuesta)`
- **Tipo:** función
- **Qué hace:** Devuelve JSON (o `null` si 204); si no es 2xx lanza ErrorApi con el mensaje del servidor.
- **Llama a:** `c.apiBase.ErrorApi`
- **Se llama desde:** `c.apiBase.solicitar`

#### `solicitar(metodo, ruta, cuerpo)`
- **Tipo:** función
- **Qué hace:** Ejecuta `fetch` y delega la interpretación; un fallo de red se convierte en ErrorApi 503.
- **Llama a:** `c.apiBase.construirUrl`, `c.apiBase.interpretarRespuesta`, `c.apiBase.ErrorApi`
- **Se llama desde:** `c.apiBase.obtener`, `c.apiBase.crear`, `c.apiBase.reemplazar`, `c.apiBase.modificar`, `c.apiBase.eliminar`

#### `obtener(ruta)`
- **Tipo:** función
- **Qué hace:** GET.
- **Llama a:** `c.apiBase.solicitar`
- **Se llama desde:** `c.api.cursos.pedirCursos`, `c.api.cursos.pedirCursosPopulares`, `c.api.cursos.pedirCurso`, `c.api.secciones.pedirSecciones`, `c.api.secciones.pedirSeccionesInscribibles`, `c.api.catalogos.pedirCategorias`, `c.api.catalogos.pedirCarreras`, `c.api.resumen.pedirResumenInscripciones`, `c.api.inscripciones.pedirInscripciones`, `c.api.estudiantes.pedirEstudiante`

#### `crear(ruta, cuerpo)`
- **Tipo:** función
- **Qué hace:** POST.
- **Llama a:** `c.apiBase.solicitar`
- **Se llama desde:** `c.api.secciones.pedirCierreSeccion`, `c.api.registros.pedirRegistro`, `c.api.contactos.pedirContacto`

#### `reemplazar(ruta, cuerpo)`
- **Tipo:** función
- **Qué hace:** PUT.
- **Llama a:** `c.apiBase.solicitar`
- **Se llama desde:** `c.api.estudiantes.pedirActualizacionEstudiante`

#### `modificar(ruta, cuerpo)`
- **Tipo:** función
- **Qué hace:** PATCH.
- **Llama a:** `c.apiBase.solicitar`
- **Se llama desde:** `c.api.inscripciones.pedirCancelacion`

#### `eliminar(ruta)`
- **Tipo:** función
- **Qué hace:** DELETE.
- **Llama a:** `c.apiBase.solicitar`
- **Se llama desde:** `c.api.inscripciones.pedirEliminacion`, `c.api.estudiantes.pedirEliminacionEstudiante`

### `client/src/api/cursos.js`
Llamadas de la API de cursos.

#### `pedirCursos()`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/cursos`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.Servicios`, `c.paginas.useTabla`, API: GET /api/cursos

#### `pedirCursosPopulares()`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/cursos/populares`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.Inicio`, API: GET /api/cursos/populares

#### `pedirCurso(idCurso)`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/cursos/:id`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.Servicios`, API: GET /api/cursos/:id

### `client/src/api/secciones.js`
Llamadas de la API de secciones.

#### `pedirSecciones()`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/secciones`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.useTabla`, API: GET /api/secciones

#### `pedirSeccionesInscribibles()`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/secciones/inscribibles`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.useRegistro`, API: GET /api/secciones/inscribibles

#### `pedirCierreSeccion(idSeccion)`
- **Tipo:** función
- **Qué hace:** Invoca `POST /api/secciones/:id/cerrar`.
- **Llama a:** `c.apiBase.crear`
- **Se llama desde:** `c.paginas.useTabla`, API: POST /api/secciones/:id/cerrar

### `client/src/api/catalogos.js`
Llamadas de la API de catalogos.

#### `pedirCategorias()`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/categorias`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.Servicios`, API: GET /api/categorias

#### `pedirCarreras()`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/carreras`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.useRegistro`, API: GET /api/carreras

### `client/src/api/resumen.js`
Llamadas de la API de resumen.

#### `pedirResumenInscripciones()`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/resumen/inscripciones`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.useTabla`, API: GET /api/resumen/inscripciones

### `client/src/api/inscripciones.js`
Llamadas de la API de inscripciones.

#### `pedirInscripciones()`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/inscripciones`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.useRegistro`, `c.paginas.useTabla`, API: GET /api/inscripciones

#### `pedirCancelacion(idInscripcion)`
- **Tipo:** función
- **Qué hace:** Invoca `PATCH /api/inscripciones/:id` con `estado = CANCELADA`.
- **Llama a:** `c.apiBase.modificar`
- **Se llama desde:** `c.paginas.useRegistro`, API: PATCH /api/inscripciones/:id

#### `pedirEliminacion(idInscripcion)`
- **Tipo:** función
- **Qué hace:** Invoca `DELETE /api/inscripciones/:id`.
- **Llama a:** `c.apiBase.eliminar`
- **Se llama desde:** `c.paginas.useRegistro`, API: DELETE /api/inscripciones/:id

### `client/src/api/estudiantes.js`
Llamadas de la API de estudiantes.

#### `pedirEstudiante(id)`
- **Tipo:** función
- **Qué hace:** Invoca `GET /api/estudiantes/:id`.
- **Llama a:** `c.apiBase.obtener`
- **Se llama desde:** `c.paginas.useRegistro`, API: GET /api/estudiantes/:id

#### `pedirActualizacionEstudiante(id, datos)`
- **Tipo:** función
- **Qué hace:** Invoca `PUT /api/estudiantes/:id`.
- **Llama a:** `c.apiBase.reemplazar`
- **Se llama desde:** `c.paginas.useRegistro`, API: PUT /api/estudiantes/:id

#### `pedirEliminacionEstudiante(id)`
- **Tipo:** función
- **Qué hace:** Invoca `DELETE /api/estudiantes/:id`.
- **Llama a:** `c.apiBase.eliminar`
- **Se llama desde:** `c.paginas.useRegistro`, API: DELETE /api/estudiantes/:id

### `client/src/api/registros.js`
Llamada del registro compuesto.

#### `pedirRegistro(solicitud)`
- **Tipo:** función
- **Qué hace:** Invoca `POST /api/registros`.
- **Llama a:** `c.apiBase.crear`
- **Se llama desde:** `c.paginas.useRegistro`, API: POST /api/registros

### `client/src/api/contactos.js`
Llamada de contacto.

#### `pedirContacto(datos)`
- **Tipo:** función
- **Qué hace:** Invoca `POST /api/contactos`.
- **Llama a:** `c.apiBase.crear`
- **Se llama desde:** `c.paginas.Contacto`, API: POST /api/contactos

### `client/src/hooks/useApi.js`
Carga de datos con estados `cargando`/`error`.

#### `useApi(solicitud, dependencias)`
- **Tipo:** hook
- **Qué hace:** Ejecuta la solicitud al montar o cambiar dependencias; descarta respuestas tardías al desmontar; devuelve `{ datos, cargando, error, recargar }`.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Inicio`, `c.paginas.Servicios`, `c.paginas.useRegistro`, `c.paginas.useTabla`

### `client/src/hooks/useFormulario.js`
Estado y validación de formularios.

#### `useFormulario(valoresIniciales, reglas)`
- **Tipo:** hook
- **Qué hace:** Gestiona valores y errores de un formulario y expone sus manejadores.
- **Llama a:** `c.useFormulario.validarCampo`, `c.useFormulario.validarTodo`, `c.useFormulario.manejarCambio`, `c.useFormulario.manejarSalida`, `c.useFormulario.validarFormulario`, `c.useFormulario.cargarValores`, `c.useFormulario.reiniciar`
- **Se llama desde:** `c.componentes.FormularioEstudiante`, `c.componentes.FormularioContacto`

#### `manejarCambio(evento)`
- **Tipo:** función
- **Qué hace:** Actualiza el valor del campo y revalida si ya mostraba error.
- **Llama a:** `c.useFormulario.validarCampo`
- **Se llama desde:** `c.useFormulario.useFormulario`, Campos de formulario (onChange)

#### `manejarSalida(evento)`
- **Tipo:** función
- **Qué hace:** Valida el campo al perder el foco.
- **Llama a:** `c.useFormulario.validarCampo`
- **Se llama desde:** `c.useFormulario.useFormulario`, Campos de formulario (onBlur)

#### `validarFormulario()`
- **Tipo:** función
- **Qué hace:** Valida todos los campos, muestra los errores y devuelve si el formulario es válido.
- **Llama a:** `c.useFormulario.validarTodo`
- **Se llama desde:** `c.useFormulario.useFormulario`, Formularios (onSubmit)

#### `cargarValores(nuevos)`
- **Tipo:** función
- **Qué hace:** Reemplaza los valores y limpia los errores.
- **Llama a:** —
- **Se llama desde:** `c.useFormulario.useFormulario`, `c.useFormulario.reiniciar`, Formularios (reiniciar)

#### `reiniciar()`
- **Tipo:** función
- **Qué hace:** Restablece los valores iniciales.
- **Llama a:** `c.useFormulario.cargarValores`
- **Se llama desde:** `c.useFormulario.useFormulario`, Formularios (tras envío exitoso)

#### `validarCampo(reglas, campo, valores)`
- **Tipo:** función · pura
- **Qué hace:** Mensaje de error de un campo.
- **Llama a:** —
- **Se llama desde:** `c.useFormulario.useFormulario`, `c.useFormulario.manejarCambio`, `c.useFormulario.manejarSalida`, `c.useFormulario.validarTodo`

#### `validarTodo(reglas, valores)`
- **Tipo:** función · pura
- **Qué hace:** Mapa de errores de todo el formulario.
- **Llama a:** `c.useFormulario.validarCampo`
- **Se llama desde:** `c.useFormulario.useFormulario`, `c.useFormulario.validarFormulario`

### `client/src/hooks/useMenuMovil.js`
Menú móvil.

#### `useMenuMovil()`
- **Tipo:** hook
- **Qué hace:** Estado abierto/cerrado; se cierra al cambiar de ruta.
- **Llama a:** —
- **Se llama desde:** `c.componentes.Encabezado`

### `client/src/hooks/useModal.js`
Modal accesible.

#### `useModal(abierto, alCerrar)`
- **Tipo:** hook
- **Qué hace:** Cierre con Escape, bloqueo de scroll y manejo del foco; devuelve la referencia del botón de cierre.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Servicios`

### `client/src/hooks/useBuscadorTabla.js`
Búsqueda y filtro de la tabla.

#### `useBuscadorTabla(cursos)`
- **Tipo:** hook
- **Qué hace:** Texto y categoría seleccionados; devuelve los cursos filtrados.
- **Llama a:** `c.tabla.filtrarCursos`, `c.tabla.filtrarPorCategoria`
- **Se llama desde:** `c.paginas.Servicios`, `c.paginas.useTabla`

### `client/src/components`
Componentes de presentación (no llaman a la API).

#### `propsDeCampo(formulario, erroresServidor, nombre)`
- **Tipo:** función · pura
- **Qué hace:** Arma las props de un campo (valor, error local o del servidor, manejadores).
- **Llama a:** —
- **Se llama desde:** `c.componentes.CamposEstudiante`

#### `Encabezado(props)`
- **Tipo:** componente
- **Qué hace:** Barra de navegación.
- **Llama a:** `c.useMenuMovil.useMenuMovil`
- **Se llama desde:** `c.componentes.MainLayout`

#### `Pie(props)`
- **Tipo:** componente
- **Qué hace:** Pie de página.
- **Llama a:** —
- **Se llama desde:** `c.componentes.MainLayout`

#### `BannerInterior(props)`
- **Tipo:** componente
- **Qué hace:** Banner de páginas interiores.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Servicios`, `c.paginas.Registro`, `c.paginas.Contacto`, `c.paginas.Tabla`

#### `LlamadoAccion(props)`
- **Tipo:** componente
- **Qué hace:** Bloque de llamado a la acción.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Inicio`, `c.paginas.Servicios`

#### `HeroInicio(props)`
- **Tipo:** componente
- **Qué hace:** Cabecera de Inicio.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Inicio`

#### `SaludoPersonalizado(props)`
- **Tipo:** componente
- **Qué hace:** Saludo según la hora.
- **Llama a:** `c.saludo.obtenerSaludo`
- **Se llama desde:** `c.paginas.Inicio`

#### `SeccionCaracteristicas(props)`
- **Tipo:** componente
- **Qué hace:** Características de la academia.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Inicio`

#### `SeccionMultimedia(props)`
- **Tipo:** componente
- **Qué hace:** Bloque multimedia.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Inicio`

#### `TarjetaCurso(props)`
- **Tipo:** componente
- **Qué hace:** Tarjeta de curso.
- **Llama a:** `d.cursosMeta.obtenerMetaCurso`, `c.formato.formatearMoneda`, `c.etiquetas.etiquetarEstadoCatalogo`
- **Se llama desde:** `c.paginas.Inicio`, `c.paginas.Servicios`

#### `ModalCurso(props)`
- **Tipo:** componente
- **Qué hace:** Detalle del curso (prerrequisitos, temario y secciones).
- **Llama a:** `c.componentes.EstadoCarga`, `d.cursosMeta.obtenerMetaCurso`, `c.formato.formatearFecha`, `c.formato.formatearMoneda`
- **Se llama desde:** `c.paginas.Servicios`

#### `FiltrosCategoria(props)`
- **Tipo:** componente
- **Qué hace:** Botones de filtro por categoría.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Servicios`

#### `SeccionTestimonios(props)`
- **Tipo:** componente
- **Qué hace:** Testimonios.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Inicio`, `c.paginas.Servicios`

#### `TablaCursos(props)`
- **Tipo:** componente
- **Qué hace:** Tabla de cursos.
- **Llama a:** `c.formato.formatearMoneda`, `c.etiquetas.etiquetarEstadoCatalogo`
- **Se llama desde:** `c.paginas.Tabla`

#### `HerramientasTabla(props)`
- **Tipo:** componente
- **Qué hace:** Búsqueda y exportación.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Tabla`

#### `TarjetaKpi(props)`
- **Tipo:** componente
- **Qué hace:** Indicador numérico.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Tabla`

#### `GraficoBarras(props)`
- **Tipo:** componente
- **Qué hace:** Gráfico de barras por curso.
- **Llama a:** `c.calculos.calcularPorcentaje`
- **Se llama desde:** `c.paginas.Tabla`

#### `PanelSecciones(props)`
- **Tipo:** componente
- **Qué hace:** Secciones con vacantes y cierre.
- **Llama a:** `c.calculos.calcularPorcentaje`, `c.formato.formatearFecha`
- **Se llama desde:** `c.paginas.Tabla`

#### `EstadoCarga(props)`
- **Tipo:** componente
- **Qué hace:** Indicador de carga y error.
- **Llama a:** —
- **Se llama desde:** `c.componentes.ModalCurso`, `c.paginas.Inicio`, `c.paginas.Servicios`, `c.paginas.Registro`, `c.paginas.Tabla`

#### `CampoFormulario(props)`
- **Tipo:** componente
- **Qué hace:** Contenedor de etiqueta, ayuda y error.
- **Llama a:** —
- **Se llama desde:** `c.componentes.CampoTexto`, `c.componentes.CampoSeleccion`, `c.componentes.AreaTexto`, `c.componentes.GrupoOpciones`

#### `CampoTexto(props)`
- **Tipo:** componente
- **Qué hace:** Campo de texto.
- **Llama a:** `c.componentes.CampoFormulario`
- **Se llama desde:** `c.componentes.CamposEstudiante`, `c.componentes.FormularioContacto`

#### `CampoSeleccion(props)`
- **Tipo:** componente
- **Qué hace:** Lista desplegable.
- **Llama a:** `c.componentes.CampoFormulario`
- **Se llama desde:** `c.componentes.CamposEstudiante`, `c.componentes.FormularioEstudiante`, `c.componentes.FormularioContacto`

#### `AreaTexto(props)`
- **Tipo:** componente
- **Qué hace:** Área de texto.
- **Llama a:** `c.componentes.CampoFormulario`
- **Se llama desde:** `c.componentes.FormularioContacto`

#### `GrupoOpciones(props)`
- **Tipo:** componente
- **Qué hace:** Opciones de radio.
- **Llama a:** `c.componentes.CampoFormulario`
- **Se llama desde:** `c.componentes.CamposEstudiante`

#### `CamposEstudiante(props)`
- **Tipo:** componente
- **Qué hace:** Campos personales del formulario de estudiante.
- **Llama a:** `c.componentes.CampoTexto`, `c.componentes.CampoSeleccion`, `c.componentes.GrupoOpciones`, `c.componentes.propsDeCampo`
- **Se llama desde:** `c.componentes.FormularioEstudiante`

#### `SelectorSecciones(props)`
- **Tipo:** componente
- **Qué hace:** Selección de secciones inscribibles.
- **Llama a:** `c.formato.formatearFecha`, `c.formato.formatearMoneda`
- **Se llama desde:** `c.componentes.FormularioEstudiante`

#### `ListaInscripciones(props)`
- **Tipo:** componente
- **Qué hace:** Lista de inscripciones.
- **Llama a:** `c.componentes.ItemInscripcion`
- **Se llama desde:** `c.paginas.Registro`

#### `ItemInscripcion(props)`
- **Tipo:** componente
- **Qué hace:** Una inscripción con acciones.
- **Llama a:** `c.etiquetas.etiquetarEstadoInscripcion`, `c.formato.formatearMoneda`
- **Se llama desde:** `c.componentes.ListaInscripciones`

#### `AvisoEdicion(props)`
- **Tipo:** componente
- **Qué hace:** Aviso de modo edición.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Registro`

#### `MensajeResultado(props)`
- **Tipo:** componente
- **Qué hace:** Mensaje de éxito o error.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Registro`, `c.paginas.Contacto`

#### `FormularioEstudiante(props)`
- **Tipo:** componente
- **Qué hace:** Formulario de estudiante.
- **Llama a:** `c.useFormulario.useFormulario`, `c.reglas.crearReglasRegistro`, `c.solicitudes.construirValoresFormulario`, `c.componentes.CamposEstudiante`, `c.componentes.CampoSeleccion`, `c.componentes.SelectorSecciones`
- **Se llama desde:** `c.paginas.Registro`

#### `FormularioContacto(props)`
- **Tipo:** componente
- **Qué hace:** Formulario de contacto.
- **Llama a:** `c.useFormulario.useFormulario`, `c.reglas.crearReglasContacto`, `c.componentes.CampoTexto`, `c.componentes.CampoSeleccion`, `c.componentes.AreaTexto`
- **Se llama desde:** `c.paginas.Contacto`

#### `InformacionInstitucional(props)`
- **Tipo:** componente
- **Qué hace:** Datos de contacto institucional.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Contacto`

#### `BeneficiosRegistro(props)`
- **Tipo:** componente
- **Qué hace:** Beneficios al registrarse.
- **Llama a:** —
- **Se llama desde:** `c.paginas.Registro`

#### `MainLayout(props)`
- **Tipo:** componente
- **Qué hace:** Estructura común de las páginas.
- **Llama a:** `c.componentes.Encabezado`, `c.componentes.Pie`
- **Se llama desde:** Router (`App.jsx`)

### `client/src/pages`
Páginas: obtienen datos y componen componentes.

#### `Inicio()`
- **Tipo:** página
- **Qué hace:** Portada con cursos populares.
- **Llama a:** `c.useApi.useApi`, `c.api.cursos.pedirCursosPopulares`, `c.componentes.HeroInicio`, `c.componentes.SaludoPersonalizado`, `c.componentes.TarjetaCurso`, `c.componentes.SeccionCaracteristicas`, `c.componentes.SeccionMultimedia`, `c.componentes.SeccionTestimonios`, `c.componentes.LlamadoAccion`, `c.componentes.EstadoCarga`
- **Se llama desde:** Ruta `/`

#### `Servicios()`
- **Tipo:** página
- **Qué hace:** Catálogo con filtro por categoría y modal con detalle del curso.
- **Llama a:** `c.useApi.useApi`, `c.useModal.useModal`, `c.api.cursos.pedirCursos`, `c.api.cursos.pedirCurso`, `c.api.catalogos.pedirCategorias`, `c.useBuscadorTabla.useBuscadorTabla`, `c.componentes.SeccionTestimonios`, `c.componentes.LlamadoAccion`, `c.componentes.FiltrosCategoria`, `c.componentes.TarjetaCurso`, `c.componentes.ModalCurso`, `c.componentes.BannerInterior`, `c.componentes.EstadoCarga`
- **Se llama desde:** Ruta `/servicios`

#### `Registro()`
- **Tipo:** página
- **Qué hace:** Registro, edición y baja de estudiantes; lista y cancelación de inscripciones.
- **Llama a:** `c.paginas.useRegistro`, `c.componentes.BannerInterior`, `c.componentes.FormularioEstudiante`, `c.componentes.ListaInscripciones`, `c.componentes.AvisoEdicion`, `c.componentes.MensajeResultado`, `c.componentes.BeneficiosRegistro`, `c.componentes.EstadoCarga`
- **Se llama desde:** Ruta `/registro`

#### `useRegistro()`
- **Tipo:** hook
- **Qué hace:** Hook de la página: carga carreras, secciones inscribibles e inscripciones; envía el registro, edita, cancela y elimina; recarga tras cada cambio.
- **Llama a:** `c.useApi.useApi`, `c.api.catalogos.pedirCarreras`, `c.api.secciones.pedirSeccionesInscribibles`, `c.api.inscripciones.pedirInscripciones`, `c.api.registros.pedirRegistro`, `c.api.estudiantes.pedirEstudiante`, `c.api.estudiantes.pedirActualizacionEstudiante`, `c.api.estudiantes.pedirEliminacionEstudiante`, `c.api.inscripciones.pedirCancelacion`, `c.api.inscripciones.pedirEliminacion`, `c.solicitudes.construirSolicitudRegistro`, `c.solicitudes.construirDatosEstudiante`
- **Se llama desde:** `c.paginas.Registro`

#### `Contacto()`
- **Tipo:** página
- **Qué hace:** Formulario de consulta e información institucional.
- **Llama a:** `c.api.contactos.pedirContacto`, `c.componentes.BannerInterior`, `c.componentes.FormularioContacto`, `c.componentes.InformacionInstitucional`, `c.componentes.MensajeResultado`
- **Se llama desde:** Ruta `/contacto`

#### `Tabla()`
- **Tipo:** página
- **Qué hace:** Panel de cursos, KPIs, gráfico y cierre de secciones.
- **Llama a:** `c.paginas.useTabla`, `c.componentes.BannerInterior`, `c.componentes.HerramientasTabla`, `c.componentes.TablaCursos`, `c.componentes.TarjetaKpi`, `c.componentes.GraficoBarras`, `c.componentes.PanelSecciones`, `c.componentes.EstadoCarga`
- **Se llama desde:** Ruta `/tabla`

#### `useTabla()`
- **Tipo:** hook
- **Qué hace:** Hook de la página: carga cursos, secciones y resumen; cierra secciones y recarga; exporta CSV.
- **Llama a:** `c.useApi.useApi`, `c.api.cursos.pedirCursos`, `c.api.secciones.pedirSecciones`, `c.api.resumen.pedirResumenInscripciones`, `c.api.secciones.pedirCierreSeccion`, `c.useBuscadorTabla.useBuscadorTabla`, `c.csv.exportarInscripcionesCsv`, `c.api.inscripciones.pedirInscripciones`
- **Se llama desde:** `c.paginas.Tabla`

## Índice de funciones

| Identificador | Archivo | Invocadores |
|---|---|---|
| `app.construirApp` | server/src/app.js | 1 |
| `app.construirModulos` | server/src/app.js | 1 |
| `app.montarCliente` | server/src/app.js | 1 |
| `app.montarManejoErrores` | server/src/app.js | 1 |
| `app.montarRutasApi` | server/src/app.js | 1 |
| `bd.consultar` | server/src/db/baseDatos.js | 29 |
| `bd.crearBaseDatos` | server/src/db/baseDatos.js | 2 |
| `bd.crearEjecutor` | server/src/db/baseDatos.js | 3 |
| `bd.ejecutarEnTransaccion` | server/src/db/baseDatos.js | 1 |
| `bd.enTransaccion` | server/src/db/baseDatos.js | 2 |
| `bd.revertir` | server/src/db/baseDatos.js | 1 |
| `c.api.catalogos.pedirCarreras` | client/src/api/catalogos.js | 1 |
| `c.api.catalogos.pedirCategorias` | client/src/api/catalogos.js | 1 |
| `c.api.contactos.pedirContacto` | client/src/api/contactos.js | 1 |
| `c.api.cursos.pedirCurso` | client/src/api/cursos.js | 1 |
| `c.api.cursos.pedirCursos` | client/src/api/cursos.js | 2 |
| `c.api.cursos.pedirCursosPopulares` | client/src/api/cursos.js | 1 |
| `c.api.estudiantes.pedirActualizacionEstudiante` | client/src/api/estudiantes.js | 1 |
| `c.api.estudiantes.pedirEliminacionEstudiante` | client/src/api/estudiantes.js | 1 |
| `c.api.estudiantes.pedirEstudiante` | client/src/api/estudiantes.js | 1 |
| `c.api.inscripciones.pedirCancelacion` | client/src/api/inscripciones.js | 1 |
| `c.api.inscripciones.pedirEliminacion` | client/src/api/inscripciones.js | 1 |
| `c.api.inscripciones.pedirInscripciones` | client/src/api/inscripciones.js | 2 |
| `c.api.registros.pedirRegistro` | client/src/api/registros.js | 1 |
| `c.api.resumen.pedirResumenInscripciones` | client/src/api/resumen.js | 1 |
| `c.api.secciones.pedirCierreSeccion` | client/src/api/secciones.js | 1 |
| `c.api.secciones.pedirSecciones` | client/src/api/secciones.js | 1 |
| `c.api.secciones.pedirSeccionesInscribibles` | client/src/api/secciones.js | 1 |
| `c.apiBase.construirUrl` | client/src/api/base.js | 1 |
| `c.apiBase.crear` | client/src/api/base.js | 3 |
| `c.apiBase.eliminar` | client/src/api/base.js | 2 |
| `c.apiBase.ErrorApi` | client/src/api/base.js | 2 |
| `c.apiBase.interpretarRespuesta` | client/src/api/base.js | 1 |
| `c.apiBase.modificar` | client/src/api/base.js | 1 |
| `c.apiBase.obtener` | client/src/api/base.js | 10 |
| `c.apiBase.reemplazar` | client/src/api/base.js | 1 |
| `c.apiBase.solicitar` | client/src/api/base.js | 5 |
| `c.calculos.calcularPorcentaje` | client/src/utils/calculos.js | 2 |
| `c.componentes.AreaTexto` | client/src/components | 1 |
| `c.componentes.AvisoEdicion` | client/src/components | 1 |
| `c.componentes.BannerInterior` | client/src/components | 4 |
| `c.componentes.BeneficiosRegistro` | client/src/components | 1 |
| `c.componentes.CampoFormulario` | client/src/components | 4 |
| `c.componentes.CampoSeleccion` | client/src/components | 3 |
| `c.componentes.CamposEstudiante` | client/src/components | 1 |
| `c.componentes.CampoTexto` | client/src/components | 2 |
| `c.componentes.Encabezado` | client/src/components | 1 |
| `c.componentes.EstadoCarga` | client/src/components | 5 |
| `c.componentes.FiltrosCategoria` | client/src/components | 1 |
| `c.componentes.FormularioContacto` | client/src/components | 1 |
| `c.componentes.FormularioEstudiante` | client/src/components | 1 |
| `c.componentes.GraficoBarras` | client/src/components | 1 |
| `c.componentes.GrupoOpciones` | client/src/components | 1 |
| `c.componentes.HeroInicio` | client/src/components | 1 |
| `c.componentes.HerramientasTabla` | client/src/components | 1 |
| `c.componentes.InformacionInstitucional` | client/src/components | 1 |
| `c.componentes.ItemInscripcion` | client/src/components | 1 |
| `c.componentes.ListaInscripciones` | client/src/components | 1 |
| `c.componentes.LlamadoAccion` | client/src/components | 2 |
| `c.componentes.MainLayout` | client/src/components | 0 |
| `c.componentes.MensajeResultado` | client/src/components | 2 |
| `c.componentes.ModalCurso` | client/src/components | 1 |
| `c.componentes.PanelSecciones` | client/src/components | 1 |
| `c.componentes.Pie` | client/src/components | 1 |
| `c.componentes.propsDeCampo` | client/src/components | 1 |
| `c.componentes.SaludoPersonalizado` | client/src/components | 1 |
| `c.componentes.SeccionCaracteristicas` | client/src/components | 1 |
| `c.componentes.SeccionMultimedia` | client/src/components | 1 |
| `c.componentes.SeccionTestimonios` | client/src/components | 2 |
| `c.componentes.SelectorSecciones` | client/src/components | 1 |
| `c.componentes.TablaCursos` | client/src/components | 1 |
| `c.componentes.TarjetaCurso` | client/src/components | 2 |
| `c.componentes.TarjetaKpi` | client/src/components | 1 |
| `c.csv.construirCsv` | client/src/utils/csv.js | 1 |
| `c.csv.escaparCelda` | client/src/utils/csv.js | 1 |
| `c.csv.exportarInscripcionesCsv` | client/src/utils/csv.js | 1 |
| `c.etiquetas.etiquetarEstadoCatalogo` | client/src/utils/etiquetas.js | 2 |
| `c.etiquetas.etiquetarEstadoInscripcion` | client/src/utils/etiquetas.js | 1 |
| `c.formato.formatearFecha` | client/src/utils/formato.js | 4 |
| `c.formato.formatearMoneda` | client/src/utils/formato.js | 5 |
| `c.paginas.Contacto` | client/src/pages | 0 |
| `c.paginas.Inicio` | client/src/pages | 0 |
| `c.paginas.Registro` | client/src/pages | 0 |
| `c.paginas.Servicios` | client/src/pages | 0 |
| `c.paginas.Tabla` | client/src/pages | 0 |
| `c.paginas.useRegistro` | client/src/pages | 1 |
| `c.paginas.useTabla` | client/src/pages | 1 |
| `c.reglas.crearReglasContacto` | client/src/utils/reglas.js | 1 |
| `c.reglas.crearReglasRegistro` | client/src/utils/reglas.js | 1 |
| `c.saludo.obtenerSaludo` | client/src/utils/saludo.js | 1 |
| `c.solicitudes.construirDatosEstudiante` | client/src/utils/solicitudes.js | 2 |
| `c.solicitudes.construirSolicitudRegistro` | client/src/utils/solicitudes.js | 1 |
| `c.solicitudes.construirValoresFormulario` | client/src/utils/solicitudes.js | 1 |
| `c.tabla.filtrarCursos` | client/src/utils/tabla.js | 1 |
| `c.tabla.filtrarPorCategoria` | client/src/utils/tabla.js | 1 |
| `c.useApi.useApi` | client/src/hooks/useApi.js | 4 |
| `c.useBuscadorTabla.useBuscadorTabla` | client/src/hooks/useBuscadorTabla.js | 2 |
| `c.useFormulario.cargarValores` | client/src/hooks/useFormulario.js | 2 |
| `c.useFormulario.manejarCambio` | client/src/hooks/useFormulario.js | 1 |
| `c.useFormulario.manejarSalida` | client/src/hooks/useFormulario.js | 1 |
| `c.useFormulario.reiniciar` | client/src/hooks/useFormulario.js | 1 |
| `c.useFormulario.useFormulario` | client/src/hooks/useFormulario.js | 2 |
| `c.useFormulario.validarCampo` | client/src/hooks/useFormulario.js | 4 |
| `c.useFormulario.validarFormulario` | client/src/hooks/useFormulario.js | 1 |
| `c.useFormulario.validarTodo` | client/src/hooks/useFormulario.js | 2 |
| `c.useMenuMovil.useMenuMovil` | client/src/hooks/useMenuMovil.js | 1 |
| `c.useModal.useModal` | client/src/hooks/useModal.js | 1 |
| `c.validadores.validarCodigoUtp` | client/src/utils/validadores.js | 1 |
| `c.validadores.validarCorreo` | client/src/utils/validadores.js | 2 |
| `c.validadores.validarDni` | client/src/utils/validadores.js | 1 |
| `c.validadores.validarFechaPasada` | client/src/utils/validadores.js | 1 |
| `c.validadores.validarLongitud` | client/src/utils/validadores.js | 1 |
| `c.validadores.validarRequerido` | client/src/utils/validadores.js | 2 |
| `c.validadores.validarTelefono` | client/src/utils/validadores.js | 2 |
| `catalogos.ctrl.crearControladorCatalogos` | server/src/modules/catalogos/catalogos.controller.js | 1 |
| `catalogos.ctrl.listarCarreras` | server/src/modules/catalogos/catalogos.controller.js | 1 |
| `catalogos.ctrl.listarCategorias` | server/src/modules/catalogos/catalogos.controller.js | 1 |
| `catalogos.mod.crearModuloCatalogos` | server/src/modules/catalogos/index.js | 1 |
| `catalogos.repo.listarCarreras` | server/src/modules/catalogos/catalogos.repository.js | 1 |
| `catalogos.repo.listarCategorias` | server/src/modules/catalogos/catalogos.repository.js | 1 |
| `catalogos.rutas.crearRutasCatalogos` | server/src/modules/catalogos/catalogos.routes.js | 1 |
| `catalogos.svc.crearServicioCatalogos` | server/src/modules/catalogos/catalogos.service.js | 1 |
| `catalogos.svc.listarCarreras` | server/src/modules/catalogos/catalogos.service.js | 1 |
| `catalogos.svc.listarCategorias` | server/src/modules/catalogos/catalogos.service.js | 1 |
| `contactos.ctrl.crearContacto` | server/src/modules/contactos/contactos.controller.js | 1 |
| `contactos.ctrl.crearControladorContactos` | server/src/modules/contactos/contactos.controller.js | 1 |
| `contactos.ctrl.listarContactos` | server/src/modules/contactos/contactos.controller.js | 1 |
| `contactos.esq.crearContacto` | server/src/modules/contactos/contactos.schema.js | 1 |
| `contactos.mod.crearModuloContactos` | server/src/modules/contactos/index.js | 1 |
| `contactos.repo.insertarContacto` | server/src/modules/contactos/contactos.repository.js | 1 |
| `contactos.repo.listarContactos` | server/src/modules/contactos/contactos.repository.js | 1 |
| `contactos.rutas.crearRutasContactos` | server/src/modules/contactos/contactos.routes.js | 1 |
| `contactos.svc.componerMensaje` | server/src/modules/contactos/contactos.service.js | 1 |
| `contactos.svc.crearContacto` | server/src/modules/contactos/contactos.service.js | 1 |
| `contactos.svc.crearServicioContactos` | server/src/modules/contactos/contactos.service.js | 1 |
| `contactos.svc.listarContactos` | server/src/modules/contactos/contactos.service.js | 1 |
| `cursos.ctrl.crearControladorCursos` | server/src/modules/cursos/cursos.controller.js | 1 |
| `cursos.ctrl.listarCursos` | server/src/modules/cursos/cursos.controller.js | 1 |
| `cursos.ctrl.listarCursosPopulares` | server/src/modules/cursos/cursos.controller.js | 1 |
| `cursos.ctrl.obtenerCurso` | server/src/modules/cursos/cursos.controller.js | 1 |
| `cursos.esq.idCurso` | server/src/modules/cursos/cursos.schema.js | 1 |
| `cursos.esq.limitePopulares` | server/src/modules/cursos/cursos.schema.js | 1 |
| `cursos.mod.crearModuloCursos` | server/src/modules/cursos/index.js | 1 |
| `cursos.repo.buscarCursoPorId` | server/src/modules/cursos/cursos.repository.js | 1 |
| `cursos.repo.listarCursos` | server/src/modules/cursos/cursos.repository.js | 1 |
| `cursos.repo.listarCursosPorDemanda` | server/src/modules/cursos/cursos.repository.js | 1 |
| `cursos.repo.listarPrerrequisitosDeCurso` | server/src/modules/cursos/cursos.repository.js | 1 |
| `cursos.rutas.crearRutasCursos` | server/src/modules/cursos/cursos.routes.js | 1 |
| `cursos.svc.adjuntarEstadoCatalogo` | server/src/modules/cursos/cursos.service.js | 2 |
| `cursos.svc.agruparSeccionesPorCurso` | server/src/modules/cursos/cursos.service.js | 1 |
| `cursos.svc.buscarCursoRequerido` | server/src/modules/cursos/cursos.service.js | 2 |
| `cursos.svc.crearServicioCursos` | server/src/modules/cursos/cursos.service.js | 1 |
| `cursos.svc.derivarEstadoCatalogo` | server/src/modules/cursos/cursos.service.js | 1 |
| `cursos.svc.listarCursos` | server/src/modules/cursos/cursos.service.js | 1 |
| `cursos.svc.listarCursosPopulares` | server/src/modules/cursos/cursos.service.js | 1 |
| `cursos.svc.listarPrerrequisitos` | server/src/modules/cursos/cursos.service.js | 3 |
| `cursos.svc.obtenerCurso` | server/src/modules/cursos/cursos.service.js | 1 |
| `d.cursosMeta.obtenerMetaCurso` | client/src/data/cursosMeta.js | 2 |
| `env.cargarArchivoEnv` | server/src/config/env.js | 1 |
| `env.cargarConfiguracion` | server/src/config/env.js | 2 |
| `env.leerConfiguracion` | server/src/config/env.js | 1 |
| `errores.ErrorAplicacion` | server/src/shared/errors/errores.js | 4 |
| `errores.ErrorConflicto` | server/src/shared/errors/errores.js | 5 |
| `errores.ErrorNoEncontrado` | server/src/shared/errors/errores.js | 5 |
| `errores.ErrorServicioNoDisponible` | server/src/shared/errors/errores.js | 1 |
| `errores.ErrorValidacion` | server/src/shared/errors/errores.js | 2 |
| `esquema.exigirEsquemaRequerido` | server/src/db/verificarEsquema.js | 2 |
| `esquema.listarObjetosFaltantes` | server/src/db/verificarEsquema.js | 1 |
| `estudiantes.ctrl.actualizarEstudiante` | server/src/modules/estudiantes/estudiantes.controller.js | 1 |
| `estudiantes.ctrl.crearControladorEstudiantes` | server/src/modules/estudiantes/estudiantes.controller.js | 1 |
| `estudiantes.ctrl.crearEstudiante` | server/src/modules/estudiantes/estudiantes.controller.js | 1 |
| `estudiantes.ctrl.eliminarEstudiante` | server/src/modules/estudiantes/estudiantes.controller.js | 1 |
| `estudiantes.ctrl.listarEstudiantes` | server/src/modules/estudiantes/estudiantes.controller.js | 1 |
| `estudiantes.ctrl.obtenerEstudiante` | server/src/modules/estudiantes/estudiantes.controller.js | 1 |
| `estudiantes.ctrl.obtenerHistorial` | server/src/modules/estudiantes/estudiantes.controller.js | 1 |
| `estudiantes.esq.actualizarEstudiante` | server/src/modules/estudiantes/estudiantes.schema.js | 1 |
| `estudiantes.esq.camposEstudiante` | server/src/modules/estudiantes/estudiantes.schema.js | 3 |
| `estudiantes.esq.crearEstudiante` | server/src/modules/estudiantes/estudiantes.schema.js | 1 |
| `estudiantes.esq.exigirDatosUtp` | server/src/modules/estudiantes/estudiantes.schema.js | 3 |
| `estudiantes.esq.idEstudiante` | server/src/modules/estudiantes/estudiantes.schema.js | 1 |
| `estudiantes.mod.crearModuloEstudiantes` | server/src/modules/estudiantes/index.js | 1 |
| `estudiantes.repo.actualizarEstudiante` | server/src/modules/estudiantes/estudiantes.repository.js | 1 |
| `estudiantes.repo.buscarEstudiantePorId` | server/src/modules/estudiantes/estudiantes.repository.js | 1 |
| `estudiantes.repo.buscarIdPorCorreo` | server/src/modules/estudiantes/estudiantes.repository.js | 1 |
| `estudiantes.repo.contarRegistrosDependientes` | server/src/modules/estudiantes/estudiantes.repository.js | 1 |
| `estudiantes.repo.eliminarEstudiante` | server/src/modules/estudiantes/estudiantes.repository.js | 1 |
| `estudiantes.repo.insertarEstudiante` | server/src/modules/estudiantes/estudiantes.repository.js | 1 |
| `estudiantes.repo.listarEstudiantes` | server/src/modules/estudiantes/estudiantes.repository.js | 1 |
| `estudiantes.repo.listarHistorialAcademico` | server/src/modules/estudiantes/estudiantes.repository.js | 1 |
| `estudiantes.rutas.crearRutasEstudiantes` | server/src/modules/estudiantes/estudiantes.routes.js | 1 |
| `estudiantes.svc.actualizarEstudiante` | server/src/modules/estudiantes/estudiantes.service.js | 1 |
| `estudiantes.svc.buscarEstudianteRequerido` | server/src/modules/estudiantes/estudiantes.service.js | 5 |
| `estudiantes.svc.crearEstudiante` | server/src/modules/estudiantes/estudiantes.service.js | 1 |
| `estudiantes.svc.crearEstudianteEnContexto` | server/src/modules/estudiantes/estudiantes.service.js | 2 |
| `estudiantes.svc.crearServicioEstudiantes` | server/src/modules/estudiantes/estudiantes.service.js | 1 |
| `estudiantes.svc.eliminarEstudiante` | server/src/modules/estudiantes/estudiantes.service.js | 1 |
| `estudiantes.svc.listarEstudiantes` | server/src/modules/estudiantes/estudiantes.service.js | 1 |
| `estudiantes.svc.obtenerEstudiante` | server/src/modules/estudiantes/estudiantes.service.js | 1 |
| `estudiantes.svc.obtenerHistorial` | server/src/modules/estudiantes/estudiantes.service.js | 1 |
| `estudiantes.svc.obtenerIdPorCorreoSiExiste` | server/src/modules/estudiantes/estudiantes.service.js | 1 |
| `init.abrirCliente` | server/scripts/init-db.js | 1 |
| `init.asegurarBaseExiste` | server/scripts/init-db.js | 1 |
| `init.ejecutarScripts` | server/scripts/init-db.js | 1 |
| `init.escaparIdentificador` | server/scripts/init-db.js | 1 |
| `init.exigirReinicioExplicito` | server/scripts/init-db.js | 1 |
| `init.existeBase` | server/scripts/init-db.js | 1 |
| `init.existeEsquema` | server/scripts/init-db.js | 1 |
| `init.inicializarBaseDeDatos` | server/scripts/init-db.js | 0 |
| `init.interpretarArgumentos` | server/scripts/init-db.js | 1 |
| `init.leerScriptsSql` | server/scripts/init-db.js | 1 |
| `init.validarDestinoSeguro` | server/scripts/init-db.js | 1 |
| `inscripciones.ctrl.actualizarInscripcion` | server/src/modules/inscripciones/inscripciones.controller.js | 1 |
| `inscripciones.ctrl.crearControladorInscripciones` | server/src/modules/inscripciones/inscripciones.controller.js | 1 |
| `inscripciones.ctrl.crearInscripcion` | server/src/modules/inscripciones/inscripciones.controller.js | 1 |
| `inscripciones.ctrl.eliminarInscripcion` | server/src/modules/inscripciones/inscripciones.controller.js | 1 |
| `inscripciones.ctrl.listarInscripciones` | server/src/modules/inscripciones/inscripciones.controller.js | 1 |
| `inscripciones.ctrl.obtenerInscripcion` | server/src/modules/inscripciones/inscripciones.controller.js | 1 |
| `inscripciones.esq.actualizarInscripcion` | server/src/modules/inscripciones/inscripciones.schema.js | 1 |
| `inscripciones.esq.crearInscripcion` | server/src/modules/inscripciones/inscripciones.schema.js | 1 |
| `inscripciones.esq.exigirAlgunCambio` | server/src/modules/inscripciones/inscripciones.schema.js | 1 |
| `inscripciones.esq.idInscripcion` | server/src/modules/inscripciones/inscripciones.schema.js | 1 |
| `inscripciones.mod.crearModuloInscripciones` | server/src/modules/inscripciones/index.js | 1 |
| `inscripciones.repo.actualizarInscripcion` | server/src/modules/inscripciones/inscripciones.repository.js | 1 |
| `inscripciones.repo.buscarInscripcionPorId` | server/src/modules/inscripciones/inscripciones.repository.js | 1 |
| `inscripciones.repo.eliminarInscripcion` | server/src/modules/inscripciones/inscripciones.repository.js | 1 |
| `inscripciones.repo.invocarInscribirEstudiante` | server/src/modules/inscripciones/inscripciones.repository.js | 1 |
| `inscripciones.repo.listarIdsCursoInscritos` | server/src/modules/inscripciones/inscripciones.repository.js | 1 |
| `inscripciones.repo.listarInscripciones` | server/src/modules/inscripciones/inscripciones.repository.js | 1 |
| `inscripciones.rutas.crearRutasInscripciones` | server/src/modules/inscripciones/inscripciones.routes.js | 1 |
| `inscripciones.svc.actualizarInscripcion` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `inscripciones.svc.buscarInscripcionRequerida` | server/src/modules/inscripciones/inscripciones.service.js | 4 |
| `inscripciones.svc.calcularPrerrequisitosFaltantes` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `inscripciones.svc.crearInscripcion` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `inscripciones.svc.crearServicioInscripciones` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `inscripciones.svc.eliminarInscripcion` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `inscripciones.svc.esTransicionPermitida` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `inscripciones.svc.inscribirEnContexto` | server/src/modules/inscripciones/inscripciones.service.js | 2 |
| `inscripciones.svc.listarInscripciones` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `inscripciones.svc.obtenerInscripcion` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `inscripciones.svc.verificarPrerrequisitos` | server/src/modules/inscripciones/inscripciones.service.js | 1 |
| `mapeo.aCamelCase` | server/src/shared/mapeo.js | 1 |
| `mapeo.mapearFila` | server/src/shared/mapeo.js | 11 |
| `mapeo.mapearFilas` | server/src/shared/mapeo.js | 13 |
| `mwcli.crearClienteEstatico` | server/src/shared/middlewares/clienteEstatico.js | 1 |
| `mwcli.crearFallbackSpa` | server/src/shared/middlewares/clienteEstatico.js | 1 |
| `mwerr.construirCuerpoError` | server/src/shared/middlewares/manejadorErrores.js | 1 |
| `mwerr.manejarErrores` | server/src/shared/middlewares/manejadorErrores.js | 1 |
| `mwerr.registrarErrorInesperado` | server/src/shared/middlewares/manejadorErrores.js | 1 |
| `mwnoenc.manejarRutaInexistente` | server/src/shared/middlewares/rutaInexistente.js | 1 |
| `mwval.describirIncidencias` | server/src/shared/middlewares/validarSolicitud.js | 1 |
| `mwval.validarSolicitud` | server/src/shared/middlewares/validarSolicitud.js | 9 |
| `pgmap.buscarMensajeDeRestriccion` | server/src/shared/pgErrorMapper.js | 1 |
| `pgmap.esErrorDeConexion` | server/src/shared/pgErrorMapper.js | 1 |
| `pgmap.traducirErrorPostgres` | server/src/shared/pgErrorMapper.js | 1 |
| `pool.crearParsersDeTipos` | server/src/db/pool.js | 1 |
| `pool.crearPool` | server/src/db/pool.js | 1 |
| `registros.ctrl.crearControladorRegistros` | server/src/modules/registros/registros.controller.js | 1 |
| `registros.ctrl.registrar` | server/src/modules/registros/registros.controller.js | 1 |
| `registros.esq.exigirSeccionesSinRepetir` | server/src/modules/registros/registros.schema.js | 1 |
| `registros.esq.registro` | server/src/modules/registros/registros.schema.js | 1 |
| `registros.mod.crearModuloRegistros` | server/src/modules/registros/index.js | 1 |
| `registros.rutas.crearRutasRegistros` | server/src/modules/registros/registros.routes.js | 1 |
| `registros.svc.cargarItemsDeSolicitud` | server/src/modules/registros/registros.service.js | 1 |
| `registros.svc.crearServicioRegistros` | server/src/modules/registros/registros.service.js | 1 |
| `registros.svc.inscribirEnOrden` | server/src/modules/registros/registros.service.js | 1 |
| `registros.svc.ordenarPorPrerrequisitos` | server/src/modules/registros/registros.service.js | 1 |
| `registros.svc.registrar` | server/src/modules/registros/registros.service.js | 1 |
| `reloj.obtenerFechaHoy` | server/src/shared/reloj.js | 5 |
| `resumen.ctrl.crearControladorResumen` | server/src/modules/resumen/resumen.controller.js | 1 |
| `resumen.ctrl.obtenerResumenInscripciones` | server/src/modules/resumen/resumen.controller.js | 1 |
| `resumen.mod.crearModuloResumen` | server/src/modules/resumen/index.js | 1 |
| `resumen.repo.listarResumenPorCurso` | server/src/modules/resumen/resumen.repository.js | 1 |
| `resumen.rutas.crearRutasResumen` | server/src/modules/resumen/resumen.routes.js | 1 |
| `resumen.svc.calcularResumen` | server/src/modules/resumen/resumen.service.js | 1 |
| `resumen.svc.crearServicioResumen` | server/src/modules/resumen/resumen.service.js | 1 |
| `resumen.svc.elegirCursoMasSolicitado` | server/src/modules/resumen/resumen.service.js | 1 |
| `resumen.svc.obtenerResumenInscripciones` | server/src/modules/resumen/resumen.service.js | 1 |
| `salud.ctrl.crearControladorSalud` | server/src/modules/salud/salud.controller.js | 1 |
| `salud.ctrl.informarSalud` | server/src/modules/salud/salud.controller.js | 1 |
| `salud.mod.crearModuloSalud` | server/src/modules/salud/index.js | 1 |
| `salud.repo.comprobarConexion` | server/src/modules/salud/salud.repository.js | 1 |
| `salud.rutas.crearRutasSalud` | server/src/modules/salud/salud.routes.js | 1 |
| `salud.svc.consultarSalud` | server/src/modules/salud/salud.service.js | 1 |
| `salud.svc.crearServicioSalud` | server/src/modules/salud/salud.service.js | 1 |
| `secciones.ctrl.cerrarSeccion` | server/src/modules/secciones/secciones.controller.js | 1 |
| `secciones.ctrl.crearControladorSecciones` | server/src/modules/secciones/secciones.controller.js | 1 |
| `secciones.ctrl.listarSecciones` | server/src/modules/secciones/secciones.controller.js | 1 |
| `secciones.ctrl.listarSeccionesInscribibles` | server/src/modules/secciones/secciones.controller.js | 1 |
| `secciones.esq.idSeccion` | server/src/modules/secciones/secciones.schema.js | 1 |
| `secciones.mod.crearModuloSecciones` | server/src/modules/secciones/index.js | 1 |
| `secciones.repo.buscarSeccionPorId` | server/src/modules/secciones/secciones.repository.js | 1 |
| `secciones.repo.invocarCerrarSeccion` | server/src/modules/secciones/secciones.repository.js | 1 |
| `secciones.repo.listarSecciones` | server/src/modules/secciones/secciones.repository.js | 2 |
| `secciones.repo.listarSeccionesPorCurso` | server/src/modules/secciones/secciones.repository.js | 1 |
| `secciones.rutas.crearRutasSecciones` | server/src/modules/secciones/secciones.routes.js | 1 |
| `secciones.svc.buscarSeccionRequerida` | server/src/modules/secciones/secciones.service.js | 3 |
| `secciones.svc.cerrarSeccion` | server/src/modules/secciones/secciones.service.js | 1 |
| `secciones.svc.crearServicioSecciones` | server/src/modules/secciones/secciones.service.js | 1 |
| `secciones.svc.esInscribible` | server/src/modules/secciones/secciones.service.js | 1 |
| `secciones.svc.estaVigente` | server/src/modules/secciones/secciones.service.js | 3 |
| `secciones.svc.exigirSeccionVigente` | server/src/modules/secciones/secciones.service.js | 1 |
| `secciones.svc.listarSecciones` | server/src/modules/secciones/secciones.service.js | 2 |
| `secciones.svc.listarSeccionesDeCurso` | server/src/modules/secciones/secciones.service.js | 1 |
| `secciones.svc.listarSeccionesInscribibles` | server/src/modules/secciones/secciones.service.js | 1 |
| `server.apagarConGracia` | server/src/server.js | 1 |
| `server.iniciarServidor` | server/src/server.js | 0 |
| `server.verificarBaseDeDatos` | server/src/server.js | 1 |
| `val.codigoUtpOpcional` | server/src/shared/validacion.js | 1 |
| `val.correo` | server/src/shared/validacion.js | 2 |
| `val.dni` | server/src/shared/validacion.js | 1 |
| `val.enteroConDefecto` | server/src/shared/validacion.js | 1 |
| `val.enumerado` | server/src/shared/validacion.js | 2 |
| `val.enumeradoOpcional` | server/src/shared/validacion.js | 3 |
| `val.fechaPasada` | server/src/shared/validacion.js | 1 |
| `val.idPositivo` | server/src/shared/validacion.js | 6 |
| `val.idPositivoOpcional` | server/src/shared/validacion.js | 2 |
| `val.telefono` | server/src/shared/validacion.js | 2 |
| `val.textoEntre` | server/src/shared/validacion.js | 1 |
| `val.textoOpcional` | server/src/shared/validacion.js | 1 |
| `val.textoRequerido` | server/src/shared/validacion.js | 2 |
| `vman.compararInventarios` | server/scripts/verificar-manual.js | 1 |
| `vman.extraerFuncionesDeclaradas` | server/scripts/verificar-manual.js | 1 |
| `vman.leerInventarioDelManual` | server/scripts/verificar-manual.js | 1 |
| `vman.verificarManual` | server/scripts/verificar-manual.js | 0 |
| `vreg.buscarSqlProhibido` | server/scripts/verificar-reglas.js | 1 |
| `vreg.calcularHash` | server/scripts/verificar-reglas.js | 1 |
| `vreg.ejecutarVerificaciones` | server/scripts/verificar-reglas.js | 0 |
| `vreg.listarArchivosJs` | server/scripts/verificar-reglas.js | 1 |
| `vreg.verificarScriptsIntactos` | server/scripts/verificar-reglas.js | 1 |
| `vreg.verificarSqlSoloDml` | server/scripts/verificar-reglas.js | 1 |

## Resultado de las validaciones

- ✅ Sin referencias rotas, dependencias prohibidas, ciclos ni funciones sin invocador.