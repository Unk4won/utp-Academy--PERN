// Final attempt - explicit connection config
import pg from "pg";

const pool = new pg.Pool({
  user: "postgres",
  host: "localhost",
  port: 5432,
  database: "postgres",
  password: "12345",
  connectionTimeout: 5000,
});

pool.connect()
  .then(client => {
    console.log("Conexión exitosa!");
    return client.query("SELECT version() as ver");
  })
  .then(r => {
    console.log("Versión:", r.rows[0].ver);
    client.release();
    pool.end();
  })
  .catch(e => {
    console.error("Error connecting:", e.message);
    console.error("Código:", e.code);
    client.release();
    pool.end();
  });