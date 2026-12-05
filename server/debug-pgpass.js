// Try with PGPASSWORD explicitly set in process.env
import pg from "pg";

process.env.PGPASSWORD = "12345";

const client = new pg.Client({
  user: "postgres",
  host: "localhost",
  port: 5432,
  database: "postgres",
  // Don't pass password in config - let pg read from PGPASSWORD env
});

client.connect()
  .then(() => {
    console.log("Conexión exitosa con PGPASSWORD env!");
    return client.query("SELECT version() as ver");
  })
  .then(r => {
    console.log("Versión:", r.rows[0].ver);
    client.end();
  })
  .catch(e => {
    console.error("Error:", e.message);
    console.error("Código:", e.code);
    client.end();
  });