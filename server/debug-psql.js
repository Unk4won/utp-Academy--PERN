// Try psql via local socket using cmd
import { exec } from "child_process";

exec('"C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe" -U postgres -c "SELECT version();"', (error, stdout, stderr) => {
  if (error) {
    console.error("Error:", error.message);
    return;
  }
  if (stderr) {
    console.error("Stderr:", stderr);
    return;
  }
  console.log("Stdout:", stdout);
});