/* Inventario del servidor, scripts de base de datos y herramientas de verificación. */
import { declarar as D, declararArchivo as A, declararEndpoint } from "./modelo.mjs";

const MODULOS = {
  salud: "Salud",
  catalogos: "Catalogos",
  cursos: "Cursos",
  secciones: "Secciones",
  estudiantes: "Estudiantes",
  inscripciones: "Inscripciones",
  registros: "Registros",
  contactos: "Contactos",
  resumen: "Resumen",
};
const MODULOS_CON_ESQUEMA = ["cursos", "secciones", "estudiantes", "inscripciones", "registros", "contactos"];

/* ---------- Helpers de declaración ---------- */
function archivosDeModulo(m) {
  const base = `server/src/modules/${m}/${m}`;
  A(`${m}.rutas`, `${base}.routes.js`, "rutas", m, "Asocia método y ruta con controlador; aplica validación.");
  A(`${m}.ctrl`, `${base}.controller.js`, "ctrl", m, "Traduce HTTP a llamadas de servicio y el resultado a respuesta.");
  A(`${m}.svc`, `${base}.service.js`, "svc", m, "Reglas de negocio y orquestación; sin HTTP ni SQL.");
  A(`${m}.repo`, `${base}.repository.js`, "repo", m, "Todo el SQL del módulo (parametrizado); único lugar que invoca vistas y procedimientos.");
  A(`${m}.mod`, `server/src/modules/${m}/index.js`, "mod", m, "Ensambla el módulo y devuelve `{ servicio, router }`.");
  if (MODULOS_CON_ESQUEMA.includes(m)) {
    A(`${m}.esq`, `${base}.schema.js`, "esq", m, "Esquemas zod: validan y transforman la entrada.");
  }
}

function repo(m, nombre, firma, que, mapea = "filas") {
  const llama = ["bd.consultar"];
  if (mapea === "filas") llama.push("mapeo.mapearFilas");
  if (mapea === "fila") llama.push("mapeo.mapearFila");
  D(`${m}.repo.${nombre}`, firma, que, { llama: llama.join(",") });
}

function esquema(m, nombre, que, llama) {
  D(`${m}.esq.${nombre}`, nombre, que, { tipo: "esquema", llama });
}

function fabricaDeServicio(m, dependencias) {
  const N = MODULOS[m];
  D(`${m}.svc.crearServicio${N}`, `crearServicio${N}(dependencias)`, `Fábrica del servicio. Recibe ${dependencias} y devuelve las operaciones del módulo; no importa singletons (inyección por parámetro).`);
}

function endpoints(m, lista) {
  const N = MODULOS[m];
  const handlers = [];
  const esquemas = new Set();
  for (const [handler, ruta, svcFn, que, esq, consumidor] of lista) {
    const id = `${m}.ctrl.${handler}`;
    D(id, `${handler}(req, res)`, `Atiende \`${ruta}\`. ${que}`, { llama: `${m}.svc.${svcFn}`, ext: `Express: ${ruta}` });
    declararEndpoint({ ruta, handler: id, consumidor });
    handlers.push(id);
    esq.forEach((nombre) => esquemas.add(`${m}.esq.${nombre}`));
  }
  D(`${m}.ctrl.crearControlador${N}`, `crearControlador${N}(servicio)`, "Fábrica del controlador: recibe el servicio y devuelve sus manejadores HTTP.");
  const llamaRutas = [...handlers, "mwval.validarSolicitud", ...esquemas].join(",");
  D(`${m}.rutas.crearRutas${N}`, `crearRutas${N}(controlador)`, "Registra en un `Router` las rutas del módulo y antepone `validarSolicitud` con el esquema que corresponda a cada una.", { llama: llamaRutas });
  D(`${m}.mod.crearModulo${N}`, `crearModulo${N}(dependencias)`, "Ensambla el módulo: servicio → controlador → rutas, y devuelve `{ servicio, router }` (los otros módulos reutilizan el servicio). Recibe `{ baseDatos, obtenerFechaHoy, ...servicios de otros módulos }` según lo que necesite.", { llama: `${m}.svc.crearServicio${N}, ${m}.ctrl.crearControlador${N}, ${m}.rutas.crearRutas${N}` });
}

Object.keys(MODULOS).forEach(archivosDeModulo);

/* ---------- Infraestructura: configuración y reloj ---------- */
A("env", "server/src/config/env.js", "env", null, "Configuración validada desde variables de entorno.");
D("env.cargarArchivoEnv", "cargarArchivoEnv()", "Carga `server/.env` con `process.loadEnvFile`. Si el archivo no existe continúa sin error: las variables pueden venir del sistema.");
D("env.leerConfiguracion", "leerConfiguracion(entorno)", "Valida con zod las variables requeridas (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SCHEMA`, `PORT`, `BD_PROTEGIDAS`, `RUTA_CLIENTE`) y devuelve un objeto congelado. Si falta o es inválida alguna, lanza un error que las enumera todas.", { puro: true, ext: "Pruebas unitarias" });
D("env.cargarConfiguracion", "cargarConfiguracion()", "Punto de entrada de la configuración: carga el archivo `.env` y devuelve `leerConfiguracion(process.env)`.", { llama: "env.cargarArchivoEnv, env.leerConfiguracion" });

A("reloj", "server/src/shared/reloj.js", "reloj", null, "Fuente única de la fecha actual.");
D("reloj.obtenerFechaHoy", "obtenerFechaHoy()", "Devuelve la fecha actual del servidor como `AAAA-MM-DD` (hora local). Se inyecta en los servicios para fijarla en las pruebas.");

/* ---------- Infraestructura: base de datos ---------- */
A("pool", "server/src/db/pool.js", "pool", null, "Creación del pool de conexiones.");
D("pool.crearParsersDeTipos", "crearParsersDeTipos()", "Construye el objeto `types` de `pg`: DATE → texto `AAAA-MM-DD` (evita el corrimiento por zona horaria al serializar), NUMERIC e INT8 → Number (evita cadenas en el JSON).", { puro: true });
D("pool.crearPool", "crearPool(configuracionBd)", "Crea el `Pool` con la opción de conexión `-c search_path=<esquema>`: cada conexión resuelve así las tablas y los procedimientos de `academia` (los cuerpos de `sp_*` usan nombres sin esquema).", { llama: "pool.crearParsersDeTipos" });

A("bd", "server/src/db/baseDatos.js", "bd", null, "Compuerta de datos: ejecutor de consultas y transacciones.");
D("bd.crearEjecutor", "crearEjecutor(origen)", "Envuelve un `Pool` o un cliente de `pg` en un ejecutor con el único método `consultar`. Es la abstracción que reciben los repositorios.");
D("bd.consultar", "consultar(texto, valores)", "Método del ejecutor: ejecuta una consulta parametrizada y devuelve solo el arreglo de filas. Es el único punto del servidor que habla con `pg`.");
D("bd.revertir", "revertir(cliente)", "Ejecuta ROLLBACK ignorando su propio fallo, para no ocultar el error original de la transacción.");
D("bd.ejecutarEnTransaccion", "ejecutarEnTransaccion(pool, trabajo)", "Toma un cliente, ejecuta BEGIN, corre `trabajo(contexto)`, hace COMMIT si termina bien o ROLLBACK si lanza, y libera el cliente en `finally`.", { llama: "bd.crearEjecutor, bd.revertir" });
D("bd.enTransaccion", "enTransaccion(trabajo)", "Método de `baseDatos`: abre una transacción con el pool y le entrega al `trabajo` un contexto con `consultar`.", { llama: "bd.ejecutarEnTransaccion" });
D("bd.crearBaseDatos", "crearBaseDatos(pool)", "Devuelve la compuerta `baseDatos` con `consultar` (sin transacción) y `enTransaccion`.", { llama: "bd.crearEjecutor" });

A("esquema", "server/src/db/verificarEsquema.js", "esquema", null, "Comprobación de solo lectura de los objetos que la app necesita.");
D("esquema.listarObjetosFaltantes", "listarObjetosFaltantes(ejecutor)", "Consulta el catálogo de PostgreSQL y devuelve los objetos requeridos que no existen: vistas `v_vacantes_seccion`, `v_historial_academico`, `v_resumen_cursos` y procedimientos `sp_inscribir_estudiante`, `sp_cerrar_seccion`. Solo lee; nunca los crea.", { llama: "bd.consultar" });
D("esquema.exigirEsquemaRequerido", "exigirEsquemaRequerido(ejecutor)", "Lanza un error descriptivo si faltan objetos e indica ejecutar `database/02_objetos.sql` en la base de la demo. La app nunca los crea por sí sola.", { llama: "esquema.listarObjetosFaltantes" });

/* ---------- Infraestructura compartida ---------- */
A("errores", "server/src/shared/errors/errores.js", "errores", null, "Jerarquía de errores esperados con código HTTP.");
D("errores.ErrorAplicacion", "ErrorAplicacion(mensaje, estado, detalle)", "Clase base de los errores esperados: lleva el código HTTP (`estado`) y un `detalle` opcional.", { tipo: "clase" });
D("errores.ErrorNoEncontrado", "ErrorNoEncontrado(recurso, id)", "404. «No existe <recurso> con id <id>».", { tipo: "clase", llama: "errores.ErrorAplicacion" });
D("errores.ErrorConflicto", "ErrorConflicto(mensaje, detalle)", "409. Estado incompatible con la operación: duplicado, sin vacantes, con registros dependientes, prerrequisito faltante.", { tipo: "clase", llama: "errores.ErrorAplicacion" });
D("errores.ErrorValidacion", "ErrorValidacion(detalle)", "422. Entrada inválida; `detalle` lista campo y mensaje.", { tipo: "clase", llama: "errores.ErrorAplicacion" });
D("errores.ErrorServicioNoDisponible", "ErrorServicioNoDisponible(mensaje)", "503. La base de datos no está accesible.", { tipo: "clase", llama: "errores.ErrorAplicacion" });

A("pgmap", "server/src/shared/pgErrorMapper.js", "pgmap", null, "Traducción de errores de PostgreSQL a errores de aplicación.");
D("pgmap.buscarMensajeDeRestriccion", "buscarMensajeDeRestriccion(nombreRestriccion)", "Busca en un diccionario el mensaje legible de una restricción (por ejemplo `estudiante_dni_key` → «El DNI ya está registrado»). Devuelve `undefined` si no figura.", { puro: true });
D("pgmap.esErrorDeConexion", "esErrorDeConexion(error)", "Indica si el error corresponde a una conexión rechazada o perdida (`ECONNREFUSED`, SQLSTATE clase 08).", { puro: true });
D("pgmap.traducirErrorPostgres", "traducirErrorPostgres(error)", "Convierte SQLSTATE en errores de aplicación: `23505` y `23503` → Conflicto, `23514` → Validación, `P0001` (RAISE de los procedimientos) → Conflicto con el mensaje del procedimiento, conexión → ServicioNoDisponible. Si no lo reconoce, devuelve el error intacto.", { puro: true, llama: "pgmap.buscarMensajeDeRestriccion, pgmap.esErrorDeConexion, errores.ErrorConflicto, errores.ErrorValidacion, errores.ErrorServicioNoDisponible" });

A("mwval", "server/src/shared/middlewares/validarSolicitud.js", "mwval", null, "Validación de cuerpo, parámetros y consulta con zod.");
D("mwval.describirIncidencias", "describirIncidencias(incidencias)", "Convierte las incidencias de zod en una lista `{ campo, mensaje }`.", { puro: true });
D("mwval.validarSolicitud", "validarSolicitud(esquemas)", "Fábrica de middleware: valida `cuerpo`, `parametros` y `consulta` con los esquemas indicados y publica los valores ya transformados en `req.datos` (en Express 5 `req.query` es de solo lectura). Si falla lanza ErrorValidacion.", { llama: "mwval.describirIncidencias, errores.ErrorValidacion" });

A("mwnoenc", "server/src/shared/middlewares/rutaInexistente.js", "mwnoenc", null, "Respuesta 404 para rutas de API inexistentes.");
D("mwnoenc.manejarRutaInexistente", "manejarRutaInexistente(req)", "Lanza ErrorNoEncontrado para cualquier ruta `/api` no registrada.", { llama: "errores.ErrorNoEncontrado", ext: "Express: app.use('/api')" });

A("mwerr", "server/src/shared/middlewares/manejadorErrores.js", "mwerr", null, "Último middleware: convierte errores en respuestas JSON.");
D("mwerr.construirCuerpoError", "construirCuerpoError(error)", "Arma el JSON `{ error: { mensaje, detalle } }` de la respuesta.", { puro: true });
D("mwerr.registrarErrorInesperado", "registrarErrorInesperado(error, req)", "Escribe en consola el error no previsto con método y ruta. Su contenido no se expone al cliente.");
D("mwerr.manejarErrores", "manejarErrores(error, req, res, next)", "Middleware final de Express: traduce el error de PostgreSQL, usa 500 genérico para lo inesperado y responde con el cuerpo estándar.", { llama: "pgmap.traducirErrorPostgres, mwerr.construirCuerpoError, mwerr.registrarErrorInesperado", ext: "Express: último middleware", excepcion: "Express exige exactamente 4 parámetros para reconocer un middleware de errores." });

A("mwcli", "server/src/shared/middlewares/clienteEstatico.js", "mwcli", null, "Sirve el cliente compilado (modo demo de un solo proceso).");
D("mwcli.crearClienteEstatico", "crearClienteEstatico(rutaDist)", "Devuelve el middleware que sirve los archivos compilados de `client/dist`.");
D("mwcli.crearFallbackSpa", "crearFallbackSpa(rutaIndice)", "Devuelve el middleware que responde `index.html` a los GET que no son `/api`, para que React Router resuelva rutas como `/registro`.");

A("val", "server/src/shared/validacion.js", "val", null, "Constructores de esquemas zod reutilizables.");
D("val.textoRequerido", "textoRequerido(maximo)", "Texto con `trim`, no vacío y de longitud máxima `maximo`.", { puro: true });
D("val.textoOpcional", "textoOpcional(maximo)", "Texto con `trim`; la cadena vacía o ausente pasa a `null` (evita violar UNIQUE con `''` en `codigo_utp`).", { puro: true });
D("val.textoEntre", "textoEntre(minimo, maximo)", "Texto con `trim` y longitud entre ambos límites.", { puro: true });
D("val.correo", "correo()", "Correo con `trim`, a minúsculas, formato válido y máximo 120 caracteres (la unicidad de la BD distingue mayúsculas).", { puro: true });
D("val.dni", "dni()", "Exactamente 8 dígitos (refleja `ck_est_dni`).", { puro: true });
D("val.telefono", "telefono()", "9 dígitos; vacío → `null`.", { puro: true });
D("val.codigoUtpOpcional", "codigoUtpOpcional()", "Letra U + 8 dígitos, convertido a mayúsculas; vacío → `null`.", { puro: true });
D("val.fechaPasada", "fechaPasada()", "Fecha `AAAA-MM-DD` anterior a hoy (refleja `ck_est_nac`).", { llama: "reloj.obtenerFechaHoy" });
D("val.idPositivo", "idPositivo()", "Entero positivo; acepta texto numérico (parámetros de ruta).", { puro: true });
D("val.idPositivoOpcional", "idPositivoOpcional()", "Igual que `idPositivo`, pero ausente o vacío → `null`.", { puro: true });
D("val.enteroConDefecto", "enteroConDefecto(minimo, maximo, defecto)", "Entero acotado con valor por defecto (por ejemplo, el límite de cursos populares).", { puro: true });
D("val.enumerado", "enumerado(valores)", "Valor de una lista cerrada; usa las mismas listas que los `CHECK ... IN` de la BD.", { puro: true });
D("val.enumeradoOpcional", "enumeradoOpcional(valores)", "Igual que `enumerado`, pero ausente o vacío → `null`.", { puro: true });

A("mapeo", "server/src/shared/mapeo.js", "mapeo", null, "Conversión de filas de la BD (snake_case) a objetos de dominio (camelCase).");
D("mapeo.aCamelCase", "aCamelCase(nombre)", "`id_curso` → `idCurso`.", { puro: true });
D("mapeo.mapearFila", "mapearFila(fila)", "Devuelve una copia de la fila con todas las claves en camelCase; si la fila es `undefined` devuelve `undefined`.", { puro: true, llama: "mapeo.aCamelCase" });
D("mapeo.mapearFilas", "mapearFilas(filas)", "Aplica `mapearFila` a cada fila.", { puro: true, llama: "mapeo.mapearFila" });

/* ---------- Composición, arranque y scripts ---------- */
A("app", "server/src/app.js", "app", null, "Raíz de composición: construye la aplicación Express sin ponerla a escuchar.");
D("app.construirModulos", "construirModulos(pool)", "Crea `baseDatos` y el reloj y ensambla cada módulo con sus dependencias explícitas. Es el único lugar donde los módulos se conectan entre sí.", { llama: "bd.crearBaseDatos, salud.mod.crearModuloSalud, catalogos.mod.crearModuloCatalogos, cursos.mod.crearModuloCursos, secciones.mod.crearModuloSecciones, estudiantes.mod.crearModuloEstudiantes, inscripciones.mod.crearModuloInscripciones, registros.mod.crearModuloRegistros, contactos.mod.crearModuloContactos, resumen.mod.crearModuloResumen" });
D("app.montarRutasApi", "montarRutasApi(app, modulos)", "Monta el parser JSON y cada router bajo `/api/...`.");
D("app.montarCliente", "montarCliente(app, rutaCliente)", "Si existe `client/dist`, sirve el cliente compilado y el fallback SPA (modo demo, un solo proceso).", { llama: "mwcli.crearClienteEstatico, mwcli.crearFallbackSpa" });
D("app.montarManejoErrores", "montarManejoErrores(app)", "Registra, al final de la cadena, la ruta `/api` inexistente y el manejador de errores.", { llama: "mwnoenc.manejarRutaInexistente, mwerr.manejarErrores" });
D("app.construirApp", "construirApp(opciones)", "Construye la aplicación Express sin escuchar (permite probarla en un puerto efímero). `opciones` = `{ pool, rutaCliente }`.", { llama: "app.construirModulos, app.montarRutasApi, app.montarCliente, app.montarManejoErrores" });

A("server", "server/src/server.js", "server", null, "Arranque del proceso.");
D("server.verificarBaseDeDatos", "verificarBaseDeDatos(pool)", "Al arrancar comprueba la conexión y la presencia de los objetos requeridos; aborta con instrucciones si faltan. Falla rápido en lugar de en la primera petición.", { llama: "bd.crearBaseDatos, esquema.exigirEsquemaRequerido" });
D("server.apagarConGracia", "apagarConGracia(servidor, pool)", "Ante SIGINT/SIGTERM deja de aceptar conexiones y cierra el pool antes de terminar.", { ext: "Señales SIGINT y SIGTERM" });
D("server.iniciarServidor", "iniciarServidor()", "Secuencia de arranque: configuración → pool → verificación de BD → app → `listen`.", { llama: "env.cargarConfiguracion, pool.crearPool, server.verificarBaseDeDatos, app.construirApp, server.apagarConGracia", ext: "Ejecución de `node src/server.js`" });

A("init", "server/scripts/init-db.js", "init", null, "Crea la base de la demo a partir de `database/*.sql` sin modificarlos.");
D("init.interpretarArgumentos", "interpretarArgumentos(argv)", "Lee la bandera `--reiniciar` de la línea de comandos.", { puro: true });
D("init.escaparIdentificador", "escaparIdentificador(nombre)", "Valida que el nombre de BD solo tenga letras, dígitos y guion bajo y lo devuelve entre comillas dobles; si no, lanza error.", { puro: true });
D("init.validarDestinoSeguro", "validarDestinoSeguro(nombreBd, basesProtegidas)", "Regla principal: aborta si el destino es una base protegida (por defecto `BaseUTP`, la original de BD2). Ninguna bandera la omite.", { puro: true });
D("init.abrirCliente", "abrirCliente(configuracion, nombreBd)", "Abre un cliente `pg` hacia la base indicada: la de mantenimiento para crear, la de la demo para cargar.");
D("init.existeBase", "existeBase(cliente, nombreBd)", "Consulta `pg_database` para saber si la base ya existe.");
D("init.asegurarBaseExiste", "asegurarBaseExiste(cliente, nombreBd)", "Crea la base nueva de la demo si no existe. Es el único `CREATE` del servidor y recae sobre una base propia de la app.", { llama: "init.existeBase, init.escaparIdentificador" });
D("init.existeEsquema", "existeEsquema(cliente)", "Indica si el esquema `academia` ya existe en la base destino.");
D("init.exigirReinicioExplicito", "exigirReinicioExplicito(existe, reiniciar)", "Si el esquema ya existe y no se pasó `--reiniciar`, aborta para no borrar los datos de la demo sin aviso.", { puro: true });
D("init.leerScriptsSql", "leerScriptsSql(directorio)", "Lee `database/01_*.sql` y `02_*.sql` en orden y devuelve `{ nombre, contenido }`. Solo lectura de archivos.");
D("init.ejecutarScripts", "ejecutarScripts(cliente, scripts)", "Ejecuta cada script como un lote (protocolo simple de `pg`), sin modificar su contenido.");
D("init.inicializarBaseDeDatos", "inicializarBaseDeDatos(argv)", "Orquesta: argumentos → configuración → validación de destino → crear base si falta → exigir reinicio explícito → ejecutar scripts → verificar objetos.", { llama: "init.interpretarArgumentos, env.cargarConfiguracion, init.validarDestinoSeguro, init.abrirCliente, init.asegurarBaseExiste, init.existeEsquema, init.exigirReinicioExplicito, init.leerScriptsSql, init.ejecutarScripts, bd.crearEjecutor, esquema.exigirEsquemaRequerido", ext: "npm run db:init" });

A("vreg", "server/scripts/verificar-reglas.js", "vreg", null, "Hace cumplir por código las reglas sobre la base de datos.");
D("vreg.listarArchivosJs", "listarArchivosJs(directorio)", "Recorre un directorio y devuelve los `.js` y `.jsx`.");
D("vreg.buscarSqlProhibido", "buscarSqlProhibido(contenido)", "Detecta DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `GRANT`, `REVOKE`) en el código de la aplicación.", { puro: true });
D("vreg.verificarSqlSoloDml", "verificarSqlSoloDml(directorioSrc)", "Falla si algún archivo de `server/src` contiene DDL. `scripts/init-db.js` queda fuera: es el único autorizado y solo ejecuta los `.sql` de `database/`.", { llama: "vreg.listarArchivosJs, vreg.buscarSqlProhibido" });
D("vreg.calcularHash", "calcularHash(rutaArchivo)", "SHA-256 del contenido de un archivo.");
D("vreg.verificarScriptsIntactos", "verificarScriptsIntactos(directorioDb)", "Compara el hash de cada `.sql` de `database/` con `database/CHECKSUMS.txt`. Cualquier cambio en el trabajo de BD2 hace fallar la verificación.", { llama: "vreg.calcularHash" });
D("vreg.ejecutarVerificaciones", "ejecutarVerificaciones()", "Corre todas las verificaciones de reglas y termina con código distinto de cero si alguna falla.", { llama: "vreg.verificarSqlSoloDml, vreg.verificarScriptsIntactos", ext: "npm run verificar:reglas; npm test" });

A("vman", "server/scripts/verificar-manual.js", "vman", null, "Compara las funciones declaradas en el código con el manual.");
D("vman.extraerFuncionesDeclaradas", "extraerFuncionesDeclaradas(contenido)", "Extrae los nombres de `function nombre(` declarados en un archivo (convención: toda función con nombre es una declaración).", { puro: true });
D("vman.leerInventarioDelManual", "leerInventarioDelManual(textoManual)", "Interpreta `MANUAL_DE_FUNCIONES.md` y devuelve, por archivo, sus funciones y tipo; ignora esquemas y clases, que no son declaraciones `function`.", { puro: true });
D("vman.compararInventarios", "compararInventarios(enCodigo, enManual)", "Devuelve las funciones sin documentar y las documentadas que ya no existen.", { puro: true });
D("vman.verificarManual", "verificarManual(raiz)", "Para cada archivo del inventario lee el código, extrae sus funciones y las compara con el manual. Falla si divergen.", { llama: "vman.leerInventarioDelManual, vman.extraerFuncionesDeclaradas, vman.compararInventarios", ext: "npm run verificar:manual; npm test" });

/* ---------- Módulo salud ---------- */
repo("salud", "comprobarConexion", "comprobarConexion(ejecutor)", "Ejecuta `SELECT 1` para confirmar que la BD responde.", null);
fabricaDeServicio("salud", "`{ baseDatos, repositorio }`");
D("salud.svc.consultarSalud", "consultarSalud()", "Devuelve `{ estado, baseDatos, hora }` tras comprobar la conexión.", { llama: "salud.repo.comprobarConexion" });
endpoints("salud", [
  ["informarSalud", "GET /api/salud", "consultarSalud", "Responde 200 con el estado de la API y de la BD.", [], "— (comprobación manual)"],
]);

/* ---------- Módulo catalogos ---------- */
repo("catalogos", "listarCategorias", "listarCategorias(ejecutor)", "`SELECT` de `categoria` ordenado por nombre.");
repo("catalogos", "listarCarreras", "listarCarreras(ejecutor)", "`SELECT` de `carrera` ordenado por nombre.");
fabricaDeServicio("catalogos", "`{ baseDatos, repositorio }`");
D("catalogos.svc.listarCategorias", "listarCategorias()", "Lista las categorías de curso.", { llama: "catalogos.repo.listarCategorias" });
D("catalogos.svc.listarCarreras", "listarCarreras()", "Lista las carreras para el formulario de estudiantes.", { llama: "catalogos.repo.listarCarreras" });
endpoints("catalogos", [
  ["listarCategorias", "GET /api/categorias", "listarCategorias", "Lista las categorías de curso.", [], "Servicios"],
  ["listarCarreras", "GET /api/carreras", "listarCarreras", "Lista las carreras.", [], "Registro"],
]);

/* ---------- Módulo cursos ---------- */
esquema("cursos", "idCurso", "Parámetro de ruta `:id` como entero positivo.", "val.idPositivo");
esquema("cursos", "limitePopulares", "Consulta `limite` (1 a 10, por defecto 3).", "val.enteroConDefecto");
repo("cursos", "listarCursos", "listarCursos(ejecutor)", "Cursos con el nombre de su categoría (`curso` + `categoria`), solo lectura.");
repo("cursos", "listarCursosPorDemanda", "listarCursosPorDemanda(ejecutor, limite)", "Cursos ordenados por inscripciones activas con la vista `v_resumen_cursos`; desempate alfabético por nombre.");
repo("cursos", "buscarCursoPorId", "buscarCursoPorId(ejecutor, id)", "Un curso por id, o `undefined` si no existe.", "fila");
repo("cursos", "listarPrerrequisitosDeCurso", "listarPrerrequisitosDeCurso(ejecutor, idCurso)", "Cursos exigidos (`{ idCurso, codigo, nombre }`) desde `curso_prerrequisito`.");
fabricaDeServicio("cursos", "`{ baseDatos, repositorio, servicioSecciones, obtenerFechaHoy }`");
D("cursos.svc.listarCursos", "listarCursos()", "Catálogo completo; a cada curso se le adjunta su estado de catálogo derivado de las secciones vigentes.", { llama: "cursos.repo.listarCursos, secciones.svc.listarSecciones, cursos.svc.agruparSeccionesPorCurso, cursos.svc.adjuntarEstadoCatalogo, reloj.obtenerFechaHoy" });
D("cursos.svc.listarCursosPopulares", "listarCursosPopulares(limite)", "Los cursos con más inscripciones activas.", { llama: "cursos.repo.listarCursosPorDemanda" });
D("cursos.svc.obtenerCurso", "obtenerCurso(id)", "Un curso con prerrequisitos, secciones (con vacantes) y estado de catálogo. Lanza ErrorNoEncontrado si no existe.", { llama: "cursos.svc.buscarCursoRequerido, cursos.svc.listarPrerrequisitos, secciones.svc.listarSeccionesDeCurso, cursos.svc.adjuntarEstadoCatalogo, reloj.obtenerFechaHoy" });
D("cursos.svc.buscarCursoRequerido", "buscarCursoRequerido(ejecutor, id)", "Devuelve el curso o lanza ErrorNoEncontrado. Admite un contexto transaccional; lo usan otros módulos.", { llama: "cursos.repo.buscarCursoPorId, errores.ErrorNoEncontrado" });
D("cursos.svc.listarPrerrequisitos", "listarPrerrequisitos(ejecutor, idCurso)", "Cursos que se deben haber inscrito antes. Admite contexto transaccional.", { llama: "cursos.repo.listarPrerrequisitosDeCurso" });
D("cursos.svc.agruparSeccionesPorCurso", "agruparSeccionesPorCurso(secciones)", "Agrupa las secciones en un `Map` por `idCurso`.", { puro: true });
D("cursos.svc.derivarEstadoCatalogo", "derivarEstadoCatalogo(estadoCurso, secciones, hoy)", "Regla: `INACTIVO` si el curso lo está o no tiene secciones vigentes; `ACTIVO` si alguna ya inició; `PROXIMO_CICLO` si todas inician después de hoy. No se guarda en la BD.", { puro: true, llama: "secciones.svc.estaVigente" });
D("cursos.svc.adjuntarEstadoCatalogo", "adjuntarEstadoCatalogo(curso, secciones, hoy)", "Devuelve el curso con el campo `estadoCatalogo`.", { puro: true, llama: "cursos.svc.derivarEstadoCatalogo" });
endpoints("cursos", [
  ["listarCursos", "GET /api/cursos", "listarCursos", "Catálogo con estado derivado.", [], "Servicios, Tabla"],
  ["listarCursosPopulares", "GET /api/cursos/populares", "listarCursosPopulares", "Cursos más solicitados; admite `limite`.", ["limitePopulares"], "Inicio"],
  ["obtenerCurso", "GET /api/cursos/:id", "obtenerCurso", "Detalle con prerrequisitos y secciones.", ["idCurso"], "Servicios (modal)"],
]);

/* ---------- Módulo secciones ---------- */
esquema("secciones", "idSeccion", "Parámetro de ruta `:id` como entero positivo.", "val.idPositivo");
repo("secciones", "listarSecciones", "listarSecciones(ejecutor)", "Lee `v_vacantes_seccion` unida a `seccion` para obtener `id_curso` y `fecha_fin`, que la vista no expone. La vista no se modifica.");
repo("secciones", "listarSeccionesPorCurso", "listarSeccionesPorCurso(ejecutor, idCurso)", "Igual que `listarSecciones`, limitada a un curso.");
repo("secciones", "buscarSeccionPorId", "buscarSeccionPorId(ejecutor, id)", "Una sección con sus vacantes, o `undefined`.", "fila");
repo("secciones", "invocarCerrarSeccion", "invocarCerrarSeccion(ejecutor, id)", "Ejecuta `CALL sp_cerrar_seccion(id)`. Es la única vía de cierre: la app no replica la regla.", null);
fabricaDeServicio("secciones", "`{ baseDatos, repositorio, obtenerFechaHoy }`");
D("secciones.svc.listarSecciones", "listarSecciones()", "Todas las secciones con vacantes disponibles.", { llama: "secciones.repo.listarSecciones" });
D("secciones.svc.listarSeccionesDeCurso", "listarSeccionesDeCurso(idCurso)", "Secciones de un curso.", { llama: "secciones.repo.listarSeccionesPorCurso" });
D("secciones.svc.listarSeccionesInscribibles", "listarSeccionesInscribibles()", "Secciones en las que hoy se puede inscribir (abiertas, vigentes y con vacantes).", { llama: "secciones.repo.listarSecciones, secciones.svc.esInscribible, reloj.obtenerFechaHoy" });
D("secciones.svc.buscarSeccionRequerida", "buscarSeccionRequerida(ejecutor, id)", "Devuelve la sección o lanza ErrorNoEncontrado. Admite contexto transaccional; lo usan otros módulos.", { llama: "secciones.repo.buscarSeccionPorId, errores.ErrorNoEncontrado" });
D("secciones.svc.cerrarSeccion", "cerrarSeccion(id)", "Verifica que exista, invoca `sp_cerrar_seccion` y devuelve la sección ya finalizada. Si el procedimiento rechaza (ya cerrada), el error llega como Conflicto.", { llama: "secciones.svc.buscarSeccionRequerida, secciones.repo.invocarCerrarSeccion" });
D("secciones.svc.exigirSeccionVigente", "exigirSeccionVigente(seccion)", "Lanza ErrorConflicto si la sección ya terminó o no está abierta. Regla de la app: la BD no valida fechas al inscribir.", { llama: "secciones.svc.estaVigente, reloj.obtenerFechaHoy, errores.ErrorConflicto" });
D("secciones.svc.estaVigente", "estaVigente(seccion, hoy)", "Verdadero si el estado es `ABIERTA` y `fechaFin` no es anterior a hoy.", { puro: true });
D("secciones.svc.esInscribible", "esInscribible(seccion, hoy)", "Verdadero si está vigente y tiene vacantes disponibles.", { puro: true, llama: "secciones.svc.estaVigente" });
endpoints("secciones", [
  ["listarSecciones", "GET /api/secciones", "listarSecciones", "Todas las secciones con vacantes.", [], "Tabla"],
  ["listarSeccionesInscribibles", "GET /api/secciones/inscribibles", "listarSeccionesInscribibles", "Solo las inscribibles hoy.", [], "Registro"],
  ["cerrarSeccion", "POST /api/secciones/:id/cerrar", "cerrarSeccion", "Cierra la sección y devuelve su estado final.", ["idSeccion"], "Tabla (panel de secciones)"],
]);

/* ---------- Módulo estudiantes ---------- */
D("estudiantes.esq.camposEstudiante", "camposEstudiante()", "Forma zod común de un estudiante (DNI, nombres, apellidos, fecha, género, correo, teléfono, distrito, carrera, tipo, nivel). La reutilizan estudiantes y registros.", { llama: "val.dni, val.textoRequerido, val.textoOpcional, val.correo, val.telefono, val.codigoUtpOpcional, val.fechaPasada, val.enumerado, val.idPositivoOpcional" });
D("estudiantes.esq.exigirDatosUtp", "exigirDatosUtp(datos, contexto)", "Si `tipoAlumno` es `ESTUDIANTE_UTP`, exige `codigoUtp` e `idCarrera` (adelanta `ck_est_utp` con un mensaje claro; la BD sigue siendo la última barrera).", { puro: true });
esquema("estudiantes", "idEstudiante", "Parámetro de ruta `:id`.", "val.idPositivo");
esquema("estudiantes", "crearEstudiante", "Cuerpo de alta de estudiante.", "estudiantes.esq.camposEstudiante, estudiantes.esq.exigirDatosUtp");
esquema("estudiantes", "actualizarEstudiante", "Cuerpo de actualización completa (PUT).", "estudiantes.esq.camposEstudiante, estudiantes.esq.exigirDatosUtp");
repo("estudiantes", "listarEstudiantes", "listarEstudiantes(ejecutor)", "Estudiantes ordenados por apellidos (usa `idx_estudiante_apellido`).");
repo("estudiantes", "buscarEstudiantePorId", "buscarEstudiantePorId(ejecutor, id)", "Un estudiante o `undefined`.", "fila");
repo("estudiantes", "buscarIdPorCorreo", "buscarIdPorCorreo(ejecutor, correo)", "Id del estudiante con ese correo, o `undefined`.", "fila");
repo("estudiantes", "insertarEstudiante", "insertarEstudiante(ejecutor, datos)", "`INSERT ... RETURNING` y devuelve la fila creada.", "fila");
repo("estudiantes", "actualizarEstudiante", "actualizarEstudiante(ejecutor, id, datos)", "`UPDATE ... RETURNING` y devuelve la fila.", "fila");
repo("estudiantes", "eliminarEstudiante", "eliminarEstudiante(ejecutor, id)", "`DELETE` por id.", null);
repo("estudiantes", "contarRegistrosDependientes", "contarRegistrosDependientes(ejecutor, id)", "Cuenta inscripciones y contactos que referencian al estudiante (sus FK no tienen `ON DELETE`).", "fila");
repo("estudiantes", "listarHistorialAcademico", "listarHistorialAcademico(ejecutor, id)", "Filas de la vista `v_historial_academico` de un estudiante.");
fabricaDeServicio("estudiantes", "`{ baseDatos, repositorio }`");
D("estudiantes.svc.listarEstudiantes", "listarEstudiantes()", "Lista todos los estudiantes.", { llama: "estudiantes.repo.listarEstudiantes" });
D("estudiantes.svc.obtenerEstudiante", "obtenerEstudiante(id)", "Un estudiante o ErrorNoEncontrado.", { llama: "estudiantes.svc.buscarEstudianteRequerido" });
D("estudiantes.svc.buscarEstudianteRequerido", "buscarEstudianteRequerido(ejecutor, id)", "Devuelve el estudiante o lanza ErrorNoEncontrado. Admite contexto transaccional.", { llama: "estudiantes.repo.buscarEstudiantePorId, errores.ErrorNoEncontrado" });
D("estudiantes.svc.crearEstudiante", "crearEstudiante(datos)", "Alta de un estudiante fuera de una transacción mayor.", { llama: "estudiantes.svc.crearEstudianteEnContexto" });
D("estudiantes.svc.crearEstudianteEnContexto", "crearEstudianteEnContexto(contexto, datos)", "Alta usando el contexto recibido (el del registro compuesto o la compuerta simple).", { llama: "estudiantes.repo.insertarEstudiante" });
D("estudiantes.svc.actualizarEstudiante", "actualizarEstudiante(id, datos)", "Verifica que exista y reemplaza sus datos.", { llama: "estudiantes.svc.buscarEstudianteRequerido, estudiantes.repo.actualizarEstudiante" });
D("estudiantes.svc.eliminarEstudiante", "eliminarEstudiante(id)", "Si tiene inscripciones o contactos lanza ErrorConflicto con las cantidades; si no, lo elimina. No toca la BD más allá del `DELETE`.", { llama: "estudiantes.svc.buscarEstudianteRequerido, estudiantes.repo.contarRegistrosDependientes, errores.ErrorConflicto, estudiantes.repo.eliminarEstudiante" });
D("estudiantes.svc.obtenerHistorial", "obtenerHistorial(id)", "Historial académico del estudiante desde la vista.", { llama: "estudiantes.svc.buscarEstudianteRequerido, estudiantes.repo.listarHistorialAcademico" });
D("estudiantes.svc.obtenerIdPorCorreoSiExiste", "obtenerIdPorCorreoSiExiste(correo)", "Id del estudiante o `undefined`. El nombre declara que la ausencia es un resultado normal (el contacto es de un interesado aún no registrado).", { llama: "estudiantes.repo.buscarIdPorCorreo" });
endpoints("estudiantes", [
  ["listarEstudiantes", "GET /api/estudiantes", "listarEstudiantes", "Lista estudiantes.", [], "— (API completa, sin pantalla)"],
  ["obtenerEstudiante", "GET /api/estudiantes/:id", "obtenerEstudiante", "Un estudiante.", ["idEstudiante"], "Registro (editar)"],
  ["crearEstudiante", "POST /api/estudiantes", "crearEstudiante", "Alta; responde 201.", ["crearEstudiante"], "— (se usa /api/registros)"],
  ["actualizarEstudiante", "PUT /api/estudiantes/:id", "actualizarEstudiante", "Reemplaza los datos.", ["idEstudiante", "actualizarEstudiante"], "Registro (editar)"],
  ["eliminarEstudiante", "DELETE /api/estudiantes/:id", "eliminarEstudiante", "Baja; responde 204 o 409 si tiene registros.", ["idEstudiante"], "Registro"],
  ["obtenerHistorial", "GET /api/estudiantes/:id/historial", "obtenerHistorial", "Historial académico.", ["idEstudiante"], "— (API completa, sin pantalla)"],
]);

/* ---------- Módulo inscripciones ---------- */
D("inscripciones.esq.exigirAlgunCambio", "exigirAlgunCambio(datos)", "Rechaza un PATCH sin `estado` ni `medioPago`.", { puro: true });
esquema("inscripciones", "idInscripcion", "Parámetro de ruta `:id`.", "val.idPositivo");
esquema("inscripciones", "crearInscripcion", "Cuerpo `{ idEstudiante, idSeccion, medioPago? }`; el monto no se acepta del cliente.", "val.idPositivo, val.enumeradoOpcional");
esquema("inscripciones", "actualizarInscripcion", "Cuerpo `{ estado?, medioPago? }` con al menos un campo.", "val.enumeradoOpcional, inscripciones.esq.exigirAlgunCambio");
repo("inscripciones", "listarInscripciones", "listarInscripciones(ejecutor)", "Inscripciones con estudiante, curso y sección (JOIN de cuatro tablas).");
repo("inscripciones", "buscarInscripcionPorId", "buscarInscripcionPorId(ejecutor, id)", "Una inscripción con `cantidadCalificaciones`, o `undefined`.", "fila");
repo("inscripciones", "invocarInscribirEstudiante", "invocarInscribirEstudiante(ejecutor, datos)", "Ejecuta `CALL sp_inscribir_estudiante(...)` con su parámetro INOUT y devuelve el id generado. El procedimiento valida sección abierta, duplicidad y vacantes con `FOR UPDATE`.", null);
repo("inscripciones", "actualizarInscripcion", "actualizarInscripcion(ejecutor, id, cambios)", "`UPDATE` de `estado` y/o `medio_pago`.", "fila");
repo("inscripciones", "eliminarInscripcion", "eliminarInscripcion(ejecutor, id)", "`DELETE`; la FK `fk_cal_ins` borra sus calificaciones en cascada.", null);
repo("inscripciones", "listarIdsCursoInscritos", "listarIdsCursoInscritos(ejecutor, idEstudiante)", "Ids de los cursos en que el estudiante tiene inscripción distinta de `CANCELADA`.");
fabricaDeServicio("inscripciones", "`{ baseDatos, repositorio, servicioEstudiantes, servicioSecciones, servicioCursos }`");
D("inscripciones.svc.listarInscripciones", "listarInscripciones()", "Lista las inscripciones con datos de presentación.", { llama: "inscripciones.repo.listarInscripciones" });
D("inscripciones.svc.obtenerInscripcion", "obtenerInscripcion(id)", "Una inscripción o ErrorNoEncontrado.", { llama: "inscripciones.svc.buscarInscripcionRequerida" });
D("inscripciones.svc.buscarInscripcionRequerida", "buscarInscripcionRequerida(ejecutor, id)", "Devuelve la inscripción o lanza ErrorNoEncontrado. Admite contexto transaccional.", { llama: "inscripciones.repo.buscarInscripcionPorId, errores.ErrorNoEncontrado" });
D("inscripciones.svc.crearInscripcion", "crearInscripcion(datos)", "Inscribe a un estudiante existente en una sección dentro de una transacción.", { llama: "bd.enTransaccion, inscripciones.svc.inscribirEnContexto" });
D("inscripciones.svc.inscribirEnContexto", "inscribirEnContexto(contexto, solicitud)", "Núcleo de la inscripción: verifica estudiante y sección, vigencia, prerrequisitos; toma el monto del costo del curso; invoca `sp_inscribir_estudiante`; devuelve la inscripción creada.", { llama: "estudiantes.svc.buscarEstudianteRequerido, secciones.svc.buscarSeccionRequerida, secciones.svc.exigirSeccionVigente, cursos.svc.buscarCursoRequerido, inscripciones.svc.verificarPrerrequisitos, inscripciones.repo.invocarInscribirEstudiante, inscripciones.svc.buscarInscripcionRequerida" });
D("inscripciones.svc.verificarPrerrequisitos", "verificarPrerrequisitos(contexto, idEstudiante, idCurso)", "Lanza ErrorConflicto con los nombres de los cursos faltantes. El procedimiento de PostgreSQL no valida prerrequisitos; la regla vive aquí y no en la BD.", { llama: "cursos.svc.listarPrerrequisitos, inscripciones.repo.listarIdsCursoInscritos, inscripciones.svc.calcularPrerrequisitosFaltantes, errores.ErrorConflicto" });
D("inscripciones.svc.calcularPrerrequisitosFaltantes", "calcularPrerrequisitosFaltantes(requeridos, idsInscritos)", "Prerrequisitos cuyo curso no figura entre los inscritos.", { puro: true });
D("inscripciones.svc.actualizarInscripcion", "actualizarInscripcion(id, cambios)", "Verifica la transición de estado y actualiza `estado` o `medioPago`.", { llama: "inscripciones.svc.buscarInscripcionRequerida, inscripciones.svc.esTransicionPermitida, errores.ErrorConflicto, inscripciones.repo.actualizarInscripcion" });
D("inscripciones.svc.esTransicionPermitida", "esTransicionPermitida(estadoActual, estadoNuevo)", "Permite `PENDIENTE→CONFIRMADA`, `PENDIENTE→CANCELADA` y `CONFIRMADA→CANCELADA`. `COMPLETADA` solo la asigna `sp_cerrar_seccion`; `CANCELADA` es final porque reactivarla eludiría el control de vacantes.", { puro: true });
D("inscripciones.svc.eliminarInscripcion", "eliminarInscripcion(id)", "Verifica que exista y la elimina; devuelve cuántas calificaciones se eliminaron en cascada.", { llama: "inscripciones.svc.buscarInscripcionRequerida, inscripciones.repo.eliminarInscripcion" });
endpoints("inscripciones", [
  ["listarInscripciones", "GET /api/inscripciones", "listarInscripciones", "Lista inscripciones.", [], "Registro"],
  ["obtenerInscripcion", "GET /api/inscripciones/:id", "obtenerInscripcion", "Una inscripción con su conteo de notas.", ["idInscripcion"], "— (API completa, sin pantalla)"],
  ["crearInscripcion", "POST /api/inscripciones", "crearInscripcion", "Inscribe a un estudiante existente; responde 201.", ["crearInscripcion"], "— (se usa /api/registros)"],
  ["actualizarInscripcion", "PATCH /api/inscripciones/:id", "actualizarInscripcion", "Cambia estado o medio de pago.", ["idInscripcion", "actualizarInscripcion"], "Registro (cancelar)"],
  ["eliminarInscripcion", "DELETE /api/inscripciones/:id", "eliminarInscripcion", "Elimina y avisa de las notas eliminadas.", ["idInscripcion"], "Registro"],
]);

/* ---------- Módulo registros ---------- */
D("registros.esq.exigirSeccionesSinRepetir", "exigirSeccionesSinRepetir(datos)", "Rechaza una solicitud con la misma sección dos veces.", { puro: true });
esquema("registros", "registro", "Cuerpo `{ ...camposEstudiante, secciones: [idSeccion], medioPago? }` con al menos una sección.", "estudiantes.esq.camposEstudiante, estudiantes.esq.exigirDatosUtp, registros.esq.exigirSeccionesSinRepetir, val.idPositivo, val.enumeradoOpcional");
fabricaDeServicio("registros", "`{ baseDatos, servicioEstudiantes, servicioInscripciones, servicioSecciones, servicioCursos }`");
D("registros.svc.registrar", "registrar(solicitud)", "Caso de uso principal: en una sola transacción crea al estudiante y lo inscribe en todas las secciones. Si cualquiera falla, no queda nada.", { llama: "bd.enTransaccion, estudiantes.svc.crearEstudianteEnContexto, registros.svc.cargarItemsDeSolicitud, registros.svc.ordenarPorPrerrequisitos, registros.svc.inscribirEnOrden" });
D("registros.svc.cargarItemsDeSolicitud", "cargarItemsDeSolicitud(contexto, idsSeccion)", "Para cada sección pedida obtiene `{ idSeccion, idCurso, idsPrerrequisito }`.", { llama: "secciones.svc.buscarSeccionRequerida, cursos.svc.listarPrerrequisitos" });
D("registros.svc.ordenarPorPrerrequisitos", "ordenarPorPrerrequisitos(items)", "Ordena las secciones para que un curso pedido en la misma solicitud se inscriba antes que el que lo exige.", { puro: true });
D("registros.svc.inscribirEnOrden", "inscribirEnOrden(contexto, idEstudiante, solicitud)", "Inscribe secuencialmente según el orden calculado; devuelve las inscripciones creadas.", { llama: "inscripciones.svc.inscribirEnContexto" });
endpoints("registros", [
  ["registrar", "POST /api/registros", "registrar", "Crea estudiante e inscripciones de forma atómica; responde 201.", ["registro"], "Registro"],
]);

/* ---------- Módulo contactos ---------- */
esquema("contactos", "crearContacto", "Cuerpo `{ nombreCompleto, correo, telefono?, asunto, mensaje (10–500), idCurso? }`.", "val.textoRequerido, val.correo, val.telefono, val.enumerado, val.textoEntre, val.idPositivoOpcional");
repo("contactos", "insertarContacto", "insertarContacto(ejecutor, contacto)", "`INSERT` en `contacto` con `canal = 'WEB'` y `estado = 'NUEVO'`.", "fila");
repo("contactos", "listarContactos", "listarContactos(ejecutor)", "Contactos más recientes primero.");
fabricaDeServicio("contactos", "`{ baseDatos, repositorio, servicioEstudiantes }`");
D("contactos.svc.crearContacto", "crearContacto(datos)", "Registra la consulta; si el correo pertenece a un estudiante la vincula (`id_estudiante`); antepone el asunto al mensaje porque la tabla no tiene columna de asunto.", { llama: "estudiantes.svc.obtenerIdPorCorreoSiExiste, contactos.svc.componerMensaje, contactos.repo.insertarContacto" });
D("contactos.svc.componerMensaje", "componerMensaje(asunto, mensaje)", "Devuelve `[Asunto] mensaje`.", { puro: true });
D("contactos.svc.listarContactos", "listarContactos()", "Lista las consultas registradas.", { llama: "contactos.repo.listarContactos" });
endpoints("contactos", [
  ["crearContacto", "POST /api/contactos", "crearContacto", "Registra una consulta; responde 201.", ["crearContacto"], "Contacto"],
  ["listarContactos", "GET /api/contactos", "listarContactos", "Lista consultas.", [], "— (API completa, sin pantalla)"],
]);

/* ---------- Módulo resumen ---------- */
repo("resumen", "listarResumenPorCurso", "listarResumenPorCurso(ejecutor)", "Todas las filas de la vista `v_resumen_cursos`.");
fabricaDeServicio("resumen", "`{ baseDatos, repositorio }`");
D("resumen.svc.obtenerResumenInscripciones", "obtenerResumenInscripciones()", "Devuelve `{ totalInscripciones, ingresosTotales, cursoMasSolicitado, porCurso }` a partir de la vista.", { llama: "resumen.repo.listarResumenPorCurso, resumen.svc.calcularResumen" });
D("resumen.svc.calcularResumen", "calcularResumen(filas)", "Totales y lista por curso.", { puro: true, llama: "resumen.svc.elegirCursoMasSolicitado" });
D("resumen.svc.elegirCursoMasSolicitado", "elegirCursoMasSolicitado(filas)", "Curso con más inscripciones; desempate alfabético; `null` si todas son cero.", { puro: true });
endpoints("resumen", [
  ["obtenerResumenInscripciones", "GET /api/resumen/inscripciones", "obtenerResumenInscripciones", "KPIs y conteo por curso.", [], "Tabla"],
]);
