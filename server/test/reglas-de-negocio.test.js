import test from "node:test";
import assert from "node:assert/strict";
import { estaVigente, esInscribible } from "../src/modules/secciones/secciones.service.js";
import { derivarEstadoCatalogo, agruparSeccionesPorCurso } from "../src/modules/cursos/cursos.service.js";
import { esTransicionPermitida, calcularPrerrequisitosFaltantes } from "../src/modules/inscripciones/inscripciones.service.js";
import { ordenarPorPrerrequisitos } from "../src/modules/registros/registros.service.js";
import { calcularResumen } from "../src/modules/resumen/resumen.service.js";
import { componerMensaje } from "../src/modules/contactos/contactos.service.js";
import { mapearFila, aCamelCase } from "../src/shared/mapeo.js";
import { traducirErrorPostgres } from "../src/shared/pgErrorMapper.js";
import { ErrorConflicto, ErrorValidacion, ErrorServicioNoDisponible } from "../src/shared/errors/errores.js";

const HOY = "2026-12-03";
const seccion = (extra) => ({ idSeccion: 1, idCurso: 1, estado: "ABIERTA", fechaInicio: "2026-11-02", fechaFin: "2026-12-27", vacantesDisponibles: 5, ...extra });

test("vigencia: abierta y fecha_fin no anterior a hoy", () => {
  assert.equal(estaVigente(seccion(), HOY), true);
  assert.equal(estaVigente(seccion({ fechaFin: "2026-12-02" }), HOY), false);
  assert.equal(estaVigente(seccion({ estado: "CERRADA" }), HOY), false);
});

test("inscribible exige vacantes", () => {
  assert.equal(esInscribible(seccion({ vacantesDisponibles: 0 }), HOY), false);
  assert.equal(esInscribible(seccion(), HOY), true);
});

test("estado de catálogo derivado", () => {
  assert.equal(derivarEstadoCatalogo("ACTIVO", [seccion()], HOY), "ACTIVO");
  assert.equal(derivarEstadoCatalogo("ACTIVO", [seccion({ fechaInicio: "2027-01-10" })], HOY), "PROXIMO_CICLO");
  assert.equal(derivarEstadoCatalogo("ACTIVO", [], HOY), "INACTIVO");
  assert.equal(derivarEstadoCatalogo("INACTIVO", [seccion()], HOY), "INACTIVO");
  assert.equal(agruparSeccionesPorCurso([seccion(), seccion({ idSeccion: 2 })]).get(1).length, 2);
});

test("transiciones de inscripción", () => {
  assert.equal(esTransicionPermitida("PENDIENTE", "CONFIRMADA"), true);
  assert.equal(esTransicionPermitida("CONFIRMADA", "CANCELADA"), true);
  assert.equal(esTransicionPermitida("CANCELADA", "CONFIRMADA"), false);
  assert.equal(esTransicionPermitida("CONFIRMADA", "COMPLETADA"), false);
});

test("prerrequisitos faltantes", () => {
  const requeridos = [{ idCurso: 1, nombre: "Python" }];
  assert.equal(calcularPrerrequisitosFaltantes(requeridos, []).length, 1);
  assert.equal(calcularPrerrequisitosFaltantes(requeridos, [1]).length, 0);
});

test("registro compuesto ordena el prerrequisito antes", () => {
  const items = [
    { idSeccion: 3, idCurso: 2, idsPrerrequisito: [1] },
    { idSeccion: 1, idCurso: 1, idsPrerrequisito: [] },
  ];
  assert.deepEqual(ordenarPorPrerrequisitos(items).map((i) => i.idCurso), [1, 2]);
});

test("resumen: totales y curso más solicitado con desempate alfabético", () => {
  const filas = [
    { idCurso: 1, curso: "Python", inscripciones: 5, ingresos: 1250.5 },
    { idCurso: 2, curso: "Marketing", inscripciones: 5, ingresos: 600 },
    { idCurso: 3, curso: "Inglés", inscripciones: 0, ingresos: 0 },
  ];
  const resumen = calcularResumen(filas);
  assert.equal(resumen.totalInscripciones, 10);
  assert.equal(resumen.ingresosTotales, 1850.5);
  assert.equal(resumen.cursoMasSolicitado.curso, "Marketing");
  assert.equal(calcularResumen([]).cursoMasSolicitado, null);
});

test("contacto antepone el asunto; mapeo a camelCase", () => {
  assert.equal(componerMensaje("cursos", "Hola"), "[cursos] Hola");
  assert.equal(aCamelCase("id_curso"), "idCurso");
  assert.deepEqual(mapearFila({ id_curso: 1, nombre_completo: "x" }), { idCurso: 1, nombreCompleto: "x" });
  assert.equal(mapearFila(undefined), undefined);
});

test("errores de PostgreSQL se traducen", () => {
  assert.ok(traducirErrorPostgres({ code: "23505", constraint: "estudiante_dni_key" }) instanceof ErrorConflicto);
  assert.ok(traducirErrorPostgres({ code: "P0001", message: "No hay vacantes disponibles en la sección 3." }) instanceof ErrorConflicto);
  assert.ok(traducirErrorPostgres({ code: "23514", constraint: "ck_est_utp" }) instanceof ErrorValidacion);
  assert.ok(traducirErrorPostgres({ code: "ECONNREFUSED" }) instanceof ErrorServicioNoDisponible);
  const desconocido = new Error("otro");
  assert.equal(traducirErrorPostgres(desconocido), desconocido);
});
