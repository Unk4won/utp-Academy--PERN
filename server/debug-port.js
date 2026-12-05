// Check if port 5432 is open
import net from "net";

const client = net.createConnection({ port: 5432, host: "localhost" }, () => {
  console.log("Puerto 5432 abierto (TCP conectado)");
  client.end();
});

client.on("error", (err) => {
  console.error("Error en puerto 5432:", err.code);
});