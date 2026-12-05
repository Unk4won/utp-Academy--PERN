// Verify academia schema in BaseUTP_demo
import pg from "pg";

const pool = new pg.Pool({
  user: "postgres",
  host: "localhost",
  port: 5432,
  database: "BaseUTP_demo",
  password: "123456",
  connectionTimeout: 5000,
});

pool.connect()
  .then(client => {
    console.log("Conexión a BaseUTP_demo exitosa!");
    return client.query("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'academia'");
  })
  .then(r => {
    console.log("Schema academia:", r.rows);
    return client.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'academia'"
    );
  })
  .then(r => {
    console.log("Tablas academia:", r.rows);
    return pool.end();
  })
  .catch(e => {
    console.error("Error:", e.message);
client.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'academia'"
    ).then(r => {
    console.log("Tablas academia:", r.rows);
    return pool.end();
  })
  });