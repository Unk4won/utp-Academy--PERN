import { cargarConfiguracion } from "./config/env.js";
import { crearPool } from "./db/pool.js";
import { crearBaseDatos } from "./db/baseDatos.js";
import { exigirEsquemaRequerido } from "./db/verificarEsquema.js";
import { construirApp } from "./app.js";

export async function verificarBaseDeDatos(pool) {
  await exigirEsquemaRequerido(crearBaseDatos(pool));
}

export function apagarConGracia(servidor, pool) {
  const cerrar = () => servidor.close(() => pool.end().then(() => process.exit(0)));
  process.on("SIGINT", cerrar);
  process.on("SIGTERM", cerrar);
}

export async function iniciarServidor() {
  const configuracion = cargarConfiguracion();
  const pool = crearPool(configuracion.bd);
  try {
    await verificarBaseDeDatos(pool);
  } catch (error) {
    console.error(`\n${error.message}\n`);
    await pool.end();
    process.exit(1);
  }
  const app = construirApp({ pool, rutaCliente: configuracion.rutaCliente });
  const servidor = app.listen(configuracion.puerto, () => {
    console.log(`UTP Academia en http://localhost:${configuracion.puerto}`);
  });
  apagarConGracia(servidor, pool);
}

iniciarServidor();
