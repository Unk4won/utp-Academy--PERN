// Test with both .pgpass and explicit password
import pg from "pg";

const client = new pg.Client({
  user: "postgres",
  host: "localhost",
  port: 5432,
  database: "postgres",
  password: "12345",
  // Also have PGPASSWORD set just in case
});

client.connect()
  .then(() => {
    console.log("Conexión exitosa!");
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