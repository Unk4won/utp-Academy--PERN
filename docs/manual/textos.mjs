/* Textos fijos del manual: reglas y convenciones. */

export const REGLA_PRINCIPAL = `**Regla principal: el trabajo de Base de Datos 2 no se modifica.**
La aplicación se adapta a la base de datos; la base de datos nunca se adapta a la aplicación.`;

export const REGLAS_BD = [
  "Los scripts de `database/` son copia literal del trabajo de BD2. Su única edición es comentar las palabras sueltas `DDL` y `DML` en `01_esquema_datos.sql`, sin efecto semántico; `database/original/` conserva la copia sin editar.",
  "`database/CHECKSUMS.txt` guarda el SHA-256 de cada `.sql`; `vreg.verificarScriptsIntactos` falla si alguno cambia.",
  "El código de `server/src` no ejecuta DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `GRANT`, `REVOKE`); `vreg.verificarSqlSoloDml` lo comprueba en cada prueba.",
  "Las vistas y procedimientos (`v_vacantes_seccion`, `v_historial_academico`, `v_resumen_cursos`, `sp_inscribir_estudiante`, `sp_cerrar_seccion`) se invocan solo desde repositorios; nunca se redefinen. Si faltan, el servidor aborta e indica ejecutar `database/02_objetos.sql`.",
  "`init-db` rechaza bases protegidas (`BaseUTP` por defecto) y exige `--reiniciar` para reconstruir un esquema existente. La demo usa una base propia (por ejemplo `BaseUTP_demo`).",
  "Las reglas que la BD no impone (prerrequisitos, vigencia de sección, transiciones de estado) viven en servicios de la aplicación y no alteran ninguna restricción.",
];

export const CONVENCIONES = [
  "Funciones de servidor ≤ 20 líneas y ≤ 3 parámetros (excepción documentada: `manejarErrores`, 4 por contrato de Express). Las fábricas de módulo (`crearServicio*`, `crearControlador*`, `crearRutas*`, `crearModulo*`, `construirModulos`) solo agrupan funciones anidadas cortas y no se miden como una sola función; en el cliente, hooks y componentes ≲ 40 líneas.",
  "Complejidad ciclomática ≤ 5 y profundidad de anidamiento ≤ 2 (ESLint: `complexity`, `max-depth`, `max-params`, `max-lines-per-function`).",
  "Sin banderas booleanas como parámetro; una función hace una sola cosa y su nombre es un verbo que lo declara.",
  "Reglas de negocio como funciones puras (sin I/O, sin reloj implícito): la fecha entra por parámetro.",
  "Errores por excepción tipificada; nunca códigos de retorno.",
  "Sin números ni textos mágicos: constantes con nombre en `shared/constantes.js`.",
  "Toda función con nombre se declara como `function nombre()`, de modo que `vman.extraerFuncionesDeclaradas` pueda compararla con este manual.",
  "Sin código muerto: una función sin invocador ni punto de entrada externo hace fallar la generación del manual.",
  "Comentarios solo donde la lógica es compleja; el nombre debe explicar el resto.",
];

export const CAPAS_SERVIDOR = "ruta → controlador → servicio → repositorio → `baseDatos`. Un servicio puede llamar a servicios de otros módulos (inyectados), nunca a su repositorio.";
export const CAPAS_CLIENTE = "página → componente / hook / api / util / data. Los componentes no llaman a la API; los hooks no llaman a la API (solo los hooks de página); `api` solo depende de `api/base`.";

/* Capas permitidas por capa de archivo. */
export const DEPENDENCIAS = {
  rutas: ["ctrl", "mwval", "esq"],
  ctrl: ["svc"],
  svc: ["svc", "repo", "bd", "errores", "reloj"],
  repo: ["bd", "mapeo"],
  esq: ["val", "esq"],
  mod: ["svc", "ctrl", "rutas"],
  app: ["mod", "bd", "mwcli", "mwnoenc", "mwerr", "app"],
  mwval: ["mwval", "errores"],
  mwerr: ["pgmap", "mwerr"],
  pgmap: ["pgmap", "errores"],
  mwnoenc: ["errores"],
  mwcli: ["mwcli"],
  val: ["reloj", "val"],
  mapeo: ["mapeo"],
  errores: ["errores"],
  bd: ["bd"],
  pool: ["pool"],
  env: ["env"],
  reloj: ["reloj"],
  esquema: ["bd", "esquema"],
  server: ["env", "pool", "esquema", "bd", "app", "server"],
  init: ["init", "env", "bd", "esquema"],
  vreg: ["vreg"],
  vman: ["vman"],
  util: ["util"],
  data: ["data"],
  hook: ["hook", "util"],
  api: ["api"],
  comp: ["comp", "hook", "util", "data"],
  pag: ["comp", "hook", "api", "util", "data", "pag"],
};
