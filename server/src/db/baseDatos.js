export function crearEjecutor(origen) {
  async function consultar(texto, valores = []) {
    const resultado = await origen.query(texto, valores);
    return resultado.rows;
  }
  return { consultar };
}

async function revertir(cliente) {
  try {
    await cliente.query("ROLLBACK");
  } catch {
    // Se conserva el error original de la transacción.
  }
}

export async function ejecutarEnTransaccion(pool, trabajo) {
  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");
    const resultado = await trabajo(crearEjecutor(cliente));
    await cliente.query("COMMIT");
    return resultado;
  } catch (error) {
    await revertir(cliente);
    throw error;
  } finally {
    cliente.release();
  }
}

export function crearBaseDatos(pool) {
  const ejecutor = crearEjecutor(pool);
  async function enTransaccion(trabajo) {
    return ejecutarEnTransaccion(pool, trabajo);
  }
  return { consultar: ejecutor.consultar, enTransaccion };
}
