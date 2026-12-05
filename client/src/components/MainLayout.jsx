import { Outlet } from "react-router-dom";
import { Encabezado } from "./Encabezado.jsx";
import { Pie } from "./Pie.jsx";

export function MainLayout() {
  return (
    <>
      <Encabezado />
      <main>
        <Outlet />
      </main>
      <Pie />
    </>
  );
}
