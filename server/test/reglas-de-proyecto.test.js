import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verificarSqlSoloDml, verificarScriptsIntactos, buscarSqlProhibido } from "../scripts/verificar-reglas.js";
import { verificarManual } from "../scripts/verificar-manual.js";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

test("la aplicación no contiene DDL", () => {
  assert.deepEqual(verificarSqlSoloDml(path.join(RAIZ, "server", "src")), []);
});

test("el detector de DDL reconoce sentencias prohibidas", () => {
  assert.equal(buscarSqlProhibido("DROP TABLE estudiante").length, 1);
  assert.equal(buscarSqlProhibido("SELECT * FROM estudiante").length, 0);
});

test("los scripts de BD2 permanecen intactos", () => {
  assert.deepEqual(verificarScriptsIntactos(path.join(RAIZ, "database")), []);
});

test("el manual de funciones coincide con el código", () => {
  assert.deepEqual(verificarManual(RAIZ), []);
});
