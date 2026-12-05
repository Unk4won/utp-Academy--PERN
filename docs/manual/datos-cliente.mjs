/* Inventario del cliente (React). Capas: util, hook, api, comp, pag, data. */
import { declarar as D, declararArchivo as A } from "./modelo.mjs";

const RAIZ = "client/src";

/* ---------- Utilidades puras ---------- */
A("c.validadores", `${RAIZ}/utils/validadores.js`, "util", null, "Validadores de campo reutilizables (sin estado).");
D("c.validadores.validarRequerido", "validarRequerido(valor)", "Devuelve mensaje si el valor está vacío tras `trim`; si no, cadena vacía.", { puro: true });
D("c.validadores.validarDni", "validarDni(valor)", "Exige 8 dígitos (espejo de `ck_est_dni`).", { puro: true });
D("c.validadores.validarCorreo", "validarCorreo(valor)", "Exige formato de correo válido.", { puro: true });
D("c.validadores.validarTelefono", "validarTelefono(valor)", "Opcional; si existe exige 9 dígitos.", { puro: true });
D("c.validadores.validarCodigoUtp", "validarCodigoUtp(valor)", "Opcional; si existe exige U + 8 dígitos.", { puro: true });
D("c.validadores.validarFechaPasada", "validarFechaPasada(valor, hoy)", "Exige fecha anterior a `hoy`.", { puro: true });
D("c.validadores.validarLongitud", "validarLongitud(valor, minimo, maximo)", "Exige longitud dentro del rango.", { puro: true });

A("c.reglas", `${RAIZ}/utils/reglas.js`, "util", null, "Mapa campo → validador de cada formulario.");
D("c.reglas.crearReglasRegistro", "crearReglasRegistro(hoy)", "Reglas del formulario de estudiante; adelantan en el cliente las del servidor (que sigue siendo la autoridad).", { puro: true, llama: "c.validadores.validarRequerido, c.validadores.validarDni, c.validadores.validarCorreo, c.validadores.validarTelefono, c.validadores.validarCodigoUtp, c.validadores.validarFechaPasada" });
D("c.reglas.crearReglasContacto", "crearReglasContacto()", "Reglas del formulario de contacto.", { puro: true, llama: "c.validadores.validarRequerido, c.validadores.validarCorreo, c.validadores.validarTelefono, c.validadores.validarLongitud" });

A("c.etiquetas", `${RAIZ}/utils/etiquetas.js`, "util", null, "Textos de presentación de estados y enumerados.");
D("c.etiquetas.etiquetarEstadoCatalogo", "etiquetarEstadoCatalogo(estado)", "`ACTIVO`/`PROXIMO_CICLO`/`INACTIVO` → texto para la insignia.", { puro: true });
D("c.etiquetas.etiquetarEstadoInscripcion", "etiquetarEstadoInscripcion(estado)", "Estado de inscripción → texto.", { puro: true });


A("c.formato", `${RAIZ}/utils/formato.js`, "util", null, "Formato de montos y fechas.");
D("c.formato.formatearMoneda", "formatearMoneda(monto)", "`S/ 1,234.50`.", { puro: true });
D("c.formato.formatearFecha", "formatearFecha(fechaIso)", "`AAAA-MM-DD` → `DD/MM/AAAA` sin pasar por `Date` (evita corrimiento de zona horaria).", { puro: true });

A("c.csv", `${RAIZ}/utils/csv.js`, "util", null, "Exportación a CSV.");
D("c.csv.escaparCelda", "escaparCelda(valor)", "Escapa comillas y separadores de una celda.", { puro: true });
D("c.csv.construirCsv", "construirCsv(encabezados, filas)", "Une encabezados y filas en texto CSV.", { puro: true, llama: "c.csv.escaparCelda" });
D("c.csv.exportarInscripcionesCsv", "exportarInscripcionesCsv(inscripciones)", "Genera y descarga el CSV de inscripciones.", { llama: "c.csv.construirCsv, c.formato.formatearFecha" });

A("c.saludo", `${RAIZ}/utils/saludo.js`, "util", null, "Saludo según la hora.");
D("c.saludo.obtenerSaludo", "obtenerSaludo(hora)", "Buenos días / tardes / noches según la hora.", { puro: true });

A("c.calculos", `${RAIZ}/utils/calculos.js`, "util", null, "Cálculos de presentación.");
D("c.calculos.calcularPorcentaje", "calcularPorcentaje(parte, total)", "Porcentaje entero; 0 si el total es 0.", { puro: true });

A("c.tabla", `${RAIZ}/utils/tabla.js`, "util", null, "Filtros del catálogo.");
D("c.tabla.filtrarCursos", "filtrarCursos(cursos, texto)", "Filtra por código, nombre, categoría o nivel, sin distinguir mayúsculas.", { puro: true });
D("c.tabla.filtrarPorCategoria", "filtrarPorCategoria(cursos, idCategoria)", "Filtra por categoría; `null` devuelve todos.", { puro: true });

A("c.solicitudes", `${RAIZ}/utils/solicitudes.js`, "util", null, "Construye los cuerpos que espera la API.");
D("c.solicitudes.construirDatosEstudiante", "construirDatosEstudiante(valores)", "Convierte los valores del formulario al cuerpo de estudiante (vacíos → `null`).", { puro: true });
D("c.solicitudes.construirSolicitudRegistro", "construirSolicitudRegistro(valores, idsSeccion)", "Cuerpo de `POST /api/registros`.", { puro: true, llama: "c.solicitudes.construirDatosEstudiante" });

D("c.solicitudes.construirValoresFormulario", "construirValoresFormulario(estudiante)", "Convierte los `null` de un estudiante en cadenas vacías para precargar el formulario de edición.", { puro: true });

A("d.cursosMeta", `${RAIZ}/data/cursosMeta.js`, "data", null, "Metadatos visuales por código de curso (imagen, icono); no están en la BD.");
D("d.cursosMeta.obtenerMetaCurso", "obtenerMetaCurso(codigo)", "Devuelve imagen y temario del curso o valores por defecto (no están en la BD).", { puro: true });

/* ---------- Servicios API ---------- */
A("c.apiBase", `${RAIZ}/api/base.js`, "api", null, "Cliente HTTP único sobre `fetch`.");
D("c.apiBase.ErrorApi", "ErrorApi(mensaje, estado, detalle)", "Error con código HTTP y detalle de campos.", { tipo: "clase" });
D("c.apiBase.construirUrl", "construirUrl(ruta)", "Antepone `/api` a la ruta (la consulta, si existe, ya va en la ruta).", { puro: true });
D("c.apiBase.interpretarRespuesta", "interpretarRespuesta(respuesta)", "Devuelve JSON (o `null` si 204); si no es 2xx lanza ErrorApi con el mensaje del servidor.", { llama: "c.apiBase.ErrorApi" });
D("c.apiBase.solicitar", "solicitar(metodo, ruta, cuerpo)", "Ejecuta `fetch` y delega la interpretación; un fallo de red se convierte en ErrorApi 503.", { llama: "c.apiBase.construirUrl, c.apiBase.interpretarRespuesta, c.apiBase.ErrorApi" });
D("c.apiBase.obtener", "obtener(ruta)", "GET.", { llama: "c.apiBase.solicitar" });
D("c.apiBase.crear", "crear(ruta, cuerpo)", "POST.", { llama: "c.apiBase.solicitar" });
D("c.apiBase.reemplazar", "reemplazar(ruta, cuerpo)", "PUT.", { llama: "c.apiBase.solicitar" });
D("c.apiBase.modificar", "modificar(ruta, cuerpo)", "PATCH.", { llama: "c.apiBase.solicitar" });
D("c.apiBase.eliminar", "eliminar(ruta)", "DELETE.", { llama: "c.apiBase.solicitar" });

const API = [
  ["cursos", [["pedirCursos", "GET /api/cursos"], ["pedirCursosPopulares", "GET /api/cursos/populares"], ["pedirCurso", "GET /api/cursos/:id"]], "obtener"],
  ["secciones", [["pedirSecciones", "GET /api/secciones"], ["pedirSeccionesInscribibles", "GET /api/secciones/inscribibles"]], "obtener"],
  ["catalogos", [["pedirCategorias", "GET /api/categorias"], ["pedirCarreras", "GET /api/carreras"]], "obtener"],
  ["resumen", [["pedirResumenInscripciones", "GET /api/resumen/inscripciones"]], "obtener"],
  ["inscripciones", [["pedirInscripciones", "GET /api/inscripciones"]], "obtener"],
];
for (const [modulo, funciones, verbo] of API) {
  A(`c.api.${modulo}`, `${RAIZ}/api/${modulo}.js`, "api", null, `Llamadas de la API de ${modulo}.`);
  for (const [nombre, endpoint] of funciones) {
    D(`c.api.${modulo}.${nombre}`, nombre === "pedirCurso" ? "pedirCurso(idCurso)" : `${nombre}()`, `Invoca \`${endpoint}\`.`, { llama: `c.apiBase.${verbo}`, ext: `API: ${endpoint}` });
  }
}
D("c.api.secciones.pedirCierreSeccion", "pedirCierreSeccion(idSeccion)", "Invoca `POST /api/secciones/:id/cerrar`.", { llama: "c.apiBase.crear", ext: "API: POST /api/secciones/:id/cerrar" });
D("c.api.inscripciones.pedirCancelacion", "pedirCancelacion(idInscripcion)", "Invoca `PATCH /api/inscripciones/:id` con `estado = CANCELADA`.", { llama: "c.apiBase.modificar", ext: "API: PATCH /api/inscripciones/:id" });
D("c.api.inscripciones.pedirEliminacion", "pedirEliminacion(idInscripcion)", "Invoca `DELETE /api/inscripciones/:id`.", { llama: "c.apiBase.eliminar", ext: "API: DELETE /api/inscripciones/:id" });

A("c.api.estudiantes", `${RAIZ}/api/estudiantes.js`, "api", null, "Llamadas de la API de estudiantes.");
D("c.api.estudiantes.pedirEstudiante", "pedirEstudiante(id)", "Invoca `GET /api/estudiantes/:id`.", { llama: "c.apiBase.obtener", ext: "API: GET /api/estudiantes/:id" });
D("c.api.estudiantes.pedirActualizacionEstudiante", "pedirActualizacionEstudiante(id, datos)", "Invoca `PUT /api/estudiantes/:id`.", { llama: "c.apiBase.reemplazar", ext: "API: PUT /api/estudiantes/:id" });
D("c.api.estudiantes.pedirEliminacionEstudiante", "pedirEliminacionEstudiante(id)", "Invoca `DELETE /api/estudiantes/:id`.", { llama: "c.apiBase.eliminar", ext: "API: DELETE /api/estudiantes/:id" });

A("c.api.registros", `${RAIZ}/api/registros.js`, "api", null, "Llamada del registro compuesto.");
D("c.api.registros.pedirRegistro", "pedirRegistro(solicitud)", "Invoca `POST /api/registros`.", { llama: "c.apiBase.crear", ext: "API: POST /api/registros" });

A("c.api.contactos", `${RAIZ}/api/contactos.js`, "api", null, "Llamada de contacto.");
D("c.api.contactos.pedirContacto", "pedirContacto(datos)", "Invoca `POST /api/contactos`.", { llama: "c.apiBase.crear", ext: "API: POST /api/contactos" });

/* ---------- Hooks ---------- */
A("c.useApi", `${RAIZ}/hooks/useApi.js`, "hook", null, "Carga de datos con estados `cargando`/`error`.");
D("c.useApi.useApi", "useApi(solicitud, dependencias)", "Ejecuta la solicitud al montar o cambiar dependencias; descarta respuestas tardías al desmontar; devuelve `{ datos, cargando, error, recargar }`.", { tipo: "hook" });

A("c.useFormulario", `${RAIZ}/hooks/useFormulario.js`, "hook", null, "Estado y validación de formularios.");
D("c.useFormulario.useFormulario", "useFormulario(valoresIniciales, reglas)", "Gestiona valores y errores de un formulario y expone sus manejadores.", { tipo: "hook", llama: "c.useFormulario.validarCampo, c.useFormulario.validarTodo, c.useFormulario.manejarCambio, c.useFormulario.manejarSalida, c.useFormulario.validarFormulario, c.useFormulario.cargarValores, c.useFormulario.reiniciar" });
D("c.useFormulario.manejarCambio", "manejarCambio(evento)", "Actualiza el valor del campo y revalida si ya mostraba error.", { llama: "c.useFormulario.validarCampo", ext: "Campos de formulario (onChange)" });
D("c.useFormulario.manejarSalida", "manejarSalida(evento)", "Valida el campo al perder el foco.", { llama: "c.useFormulario.validarCampo", ext: "Campos de formulario (onBlur)" });
D("c.useFormulario.validarFormulario", "validarFormulario()", "Valida todos los campos, muestra los errores y devuelve si el formulario es válido.", { llama: "c.useFormulario.validarTodo", ext: "Formularios (onSubmit)" });
D("c.useFormulario.cargarValores", "cargarValores(nuevos)", "Reemplaza los valores y limpia los errores.", { ext: "Formularios (reiniciar)" });
D("c.useFormulario.reiniciar", "reiniciar()", "Restablece los valores iniciales.", { llama: "c.useFormulario.cargarValores", ext: "Formularios (tras envío exitoso)" });
D("c.useFormulario.validarCampo", "validarCampo(reglas, campo, valores)", "Mensaje de error de un campo.", { puro: true });
D("c.useFormulario.validarTodo", "validarTodo(reglas, valores)", "Mapa de errores de todo el formulario.", { puro: true, llama: "c.useFormulario.validarCampo" });

A("c.useMenuMovil", `${RAIZ}/hooks/useMenuMovil.js`, "hook", null, "Menú móvil.");
D("c.useMenuMovil.useMenuMovil", "useMenuMovil()", "Estado abierto/cerrado; se cierra al cambiar de ruta.", { tipo: "hook" });


A("c.useModal", `${RAIZ}/hooks/useModal.js`, "hook", null, "Modal accesible.");
D("c.useModal.useModal", "useModal(abierto, alCerrar)", "Cierre con Escape, bloqueo de scroll y manejo del foco; devuelve la referencia del botón de cierre.", { tipo: "hook" });

A("c.useBuscadorTabla", `${RAIZ}/hooks/useBuscadorTabla.js`, "hook", null, "Búsqueda y filtro de la tabla.");
D("c.useBuscadorTabla.useBuscadorTabla", "useBuscadorTabla(cursos)", "Texto y categoría seleccionados; devuelve los cursos filtrados.", { tipo: "hook", llama: "c.tabla.filtrarCursos, c.tabla.filtrarPorCategoria" });

/* ---------- Componentes ---------- */
const COMPONENTES = {
  Encabezado: ["Barra de navegación.", "c.useMenuMovil.useMenuMovil"],
  Pie: ["Pie de página.", ""],
  BannerInterior: ["Banner de páginas interiores.", ""],
  LlamadoAccion: ["Bloque de llamado a la acción.", ""],
  HeroInicio: ["Cabecera de Inicio.", ""],
  SaludoPersonalizado: ["Saludo según la hora.", "c.saludo.obtenerSaludo"],
  SeccionCaracteristicas: ["Características de la academia.", ""],
  SeccionMultimedia: ["Bloque multimedia.", ""],
  TarjetaCurso: ["Tarjeta de curso.", "d.cursosMeta.obtenerMetaCurso, c.formato.formatearMoneda, c.etiquetas.etiquetarEstadoCatalogo"],
  ModalCurso: ["Detalle del curso (prerrequisitos, temario y secciones).", "c.componentes.EstadoCarga, d.cursosMeta.obtenerMetaCurso, c.formato.formatearFecha, c.formato.formatearMoneda"],
  FiltrosCategoria: ["Botones de filtro por categoría.", ""],
  SeccionTestimonios: ["Testimonios.", ""],
  TablaCursos: ["Tabla de cursos.", "c.formato.formatearMoneda, c.etiquetas.etiquetarEstadoCatalogo"],
  HerramientasTabla: ["Búsqueda y exportación.", ""],
  TarjetaKpi: ["Indicador numérico.", ""],
  GraficoBarras: ["Gráfico de barras por curso.", "c.calculos.calcularPorcentaje"],
  PanelSecciones: ["Secciones con vacantes y cierre.", "c.calculos.calcularPorcentaje, c.formato.formatearFecha"],
  EstadoCarga: ["Indicador de carga y error.", ""],
  CampoFormulario: ["Contenedor de etiqueta, ayuda y error.", ""],
  CampoTexto: ["Campo de texto.", "c.componentes.CampoFormulario"],
  CampoSeleccion: ["Lista desplegable.", "c.componentes.CampoFormulario"],
  AreaTexto: ["Área de texto.", "c.componentes.CampoFormulario"],
  GrupoOpciones: ["Opciones de radio.", "c.componentes.CampoFormulario"],
  CamposEstudiante: ["Campos personales del formulario de estudiante.", "c.componentes.CampoTexto, c.componentes.CampoSeleccion, c.componentes.GrupoOpciones, c.componentes.propsDeCampo"],
  SelectorSecciones: ["Selección de secciones inscribibles.", "c.formato.formatearFecha, c.formato.formatearMoneda"],
  ListaInscripciones: ["Lista de inscripciones.", "c.componentes.ItemInscripcion"],
  ItemInscripcion: ["Una inscripción con acciones.", "c.etiquetas.etiquetarEstadoInscripcion, c.formato.formatearMoneda"],
  AvisoEdicion: ["Aviso de modo edición.", ""],
  MensajeResultado: ["Mensaje de éxito o error.", ""],
  FormularioEstudiante: ["Formulario de estudiante.", "c.useFormulario.useFormulario, c.reglas.crearReglasRegistro, c.solicitudes.construirValoresFormulario, c.componentes.CamposEstudiante, c.componentes.CampoSeleccion, c.componentes.SelectorSecciones"],
  FormularioContacto: ["Formulario de contacto.", "c.useFormulario.useFormulario, c.reglas.crearReglasContacto, c.componentes.CampoTexto, c.componentes.CampoSeleccion, c.componentes.AreaTexto"],
  InformacionInstitucional: ["Datos de contacto institucional.", ""],
  BeneficiosRegistro: ["Beneficios al registrarse.", ""],
  MainLayout: ["Estructura común de las páginas.", "c.componentes.Encabezado, c.componentes.Pie"],
};
D("c.componentes.propsDeCampo", "propsDeCampo(formulario, erroresServidor, nombre)", "Arma las props de un campo (valor, error local o del servidor, manejadores).", { puro: true, archivo: "c.componentes" });
const PUNTOS_DE_ENTRADA = { MainLayout: "Router (`App.jsx`)" };
A("c.componentes", `${RAIZ}/components`, "comp", null, "Componentes de presentación (no llaman a la API).");
for (const [nombre, [que, llama]] of Object.entries(COMPONENTES)) {
  D(`c.componentes.${nombre}`, `${nombre}(props)`, que, { tipo: "componente", llama, archivo: "c.componentes", ext: PUNTOS_DE_ENTRADA[nombre] ?? "" });
}

/* ---------- Páginas ---------- */
A("c.paginas", `${RAIZ}/pages`, "pag", null, "Páginas: obtienen datos y componen componentes.");
D("c.paginas.Inicio", "Inicio()", "Portada con cursos populares.", { tipo: "página", archivo: "c.paginas", llama: "c.useApi.useApi, c.api.cursos.pedirCursosPopulares, c.componentes.HeroInicio, c.componentes.SaludoPersonalizado, c.componentes.TarjetaCurso, c.componentes.SeccionCaracteristicas, c.componentes.SeccionMultimedia, c.componentes.SeccionTestimonios, c.componentes.LlamadoAccion, c.componentes.EstadoCarga", ext: "Ruta `/`" });
D("c.paginas.Servicios", "Servicios()", "Catálogo con filtro por categoría y modal con detalle del curso.", { tipo: "página", archivo: "c.paginas", llama: "c.useApi.useApi, c.useModal.useModal, c.api.cursos.pedirCursos, c.api.cursos.pedirCurso, c.api.catalogos.pedirCategorias, c.useBuscadorTabla.useBuscadorTabla, c.componentes.SeccionTestimonios, c.componentes.LlamadoAccion, c.componentes.FiltrosCategoria, c.componentes.TarjetaCurso, c.componentes.ModalCurso, c.componentes.BannerInterior, c.componentes.EstadoCarga", ext: "Ruta `/servicios`" });
D("c.paginas.Registro", "Registro()", "Registro, edición y baja de estudiantes; lista y cancelación de inscripciones.", { tipo: "página", archivo: "c.paginas", llama: "c.paginas.useRegistro, c.componentes.BannerInterior, c.componentes.FormularioEstudiante, c.componentes.ListaInscripciones, c.componentes.AvisoEdicion, c.componentes.MensajeResultado, c.componentes.BeneficiosRegistro, c.componentes.EstadoCarga", ext: "Ruta `/registro`" });
D("c.paginas.useRegistro", "useRegistro()", "Hook de la página: carga carreras, secciones inscribibles e inscripciones; envía el registro, edita, cancela y elimina; recarga tras cada cambio.", { tipo: "hook", archivo: "c.paginas", llama: "c.useApi.useApi, c.api.catalogos.pedirCarreras, c.api.secciones.pedirSeccionesInscribibles, c.api.inscripciones.pedirInscripciones, c.api.registros.pedirRegistro, c.api.estudiantes.pedirEstudiante, c.api.estudiantes.pedirActualizacionEstudiante, c.api.estudiantes.pedirEliminacionEstudiante, c.api.inscripciones.pedirCancelacion, c.api.inscripciones.pedirEliminacion, c.solicitudes.construirSolicitudRegistro, c.solicitudes.construirDatosEstudiante" });
D("c.paginas.Contacto", "Contacto()", "Formulario de consulta e información institucional.", { tipo: "página", archivo: "c.paginas", llama: "c.api.contactos.pedirContacto, c.componentes.BannerInterior, c.componentes.FormularioContacto, c.componentes.InformacionInstitucional, c.componentes.MensajeResultado", ext: "Ruta `/contacto`" });
D("c.paginas.Tabla", "Tabla()", "Panel de cursos, KPIs, gráfico y cierre de secciones.", { tipo: "página", archivo: "c.paginas", llama: "c.paginas.useTabla, c.componentes.BannerInterior, c.componentes.HerramientasTabla, c.componentes.TablaCursos, c.componentes.TarjetaKpi, c.componentes.GraficoBarras, c.componentes.PanelSecciones, c.componentes.EstadoCarga", ext: "Ruta `/tabla`" });
D("c.paginas.useTabla", "useTabla()", "Hook de la página: carga cursos, secciones y resumen; cierra secciones y recarga; exporta CSV.", { tipo: "hook", archivo: "c.paginas", llama: "c.useApi.useApi, c.api.cursos.pedirCursos, c.api.secciones.pedirSecciones, c.api.resumen.pedirResumenInscripciones, c.api.secciones.pedirCierreSeccion, c.useBuscadorTabla.useBuscadorTabla, c.csv.exportarInscripcionesCsv, c.api.inscripciones.pedirInscripciones" });
