import pg from "pg";
import { OID_DATE, OID_NUMERIC, OID_INT8 } from "../shared/constantes.js";

const { Pool, types } = pg;

export function crearParsersDeTipos() {
  const comoTexto = (valor) => valor;
  const comoNumero = (valor) => Number(valor);
  const especiales = new Map([
    [OID_DATE, comoTexto],
    [OID_NUMERIC, comoNumero],
    [OID_INT8, comoNumero],
  ]);
  return {
    getTypeParser: (oid, formato) => especiales.get(oid) ?? types.getTypeParser(oid, formato),
  };
}

export function crearPool(configuracionBd) {
  const { schema, ...conexion } = configuracionBd;
  return new Pool({
    ...conexion,
    options: `-c search_path=${schema}`,
    types: crearParsersDeTipos(),
  });
}
