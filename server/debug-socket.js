// Try connecting without specifying host (use local socket)
import pg from "pg";

const client = new pg.Client({
  user: "postgres",
  password: "12345",
  // Don't specify host - try local socket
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