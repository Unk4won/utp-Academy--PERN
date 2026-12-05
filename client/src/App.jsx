import { Routes, Route } from "react-router-dom";
import { MainLayout } from "./components/MainLayout.jsx";
import { Inicio } from "./pages/Inicio/Inicio.jsx";
import { Servicios } from "./pages/Servicios/Servicios.jsx";
import { Registro } from "./pages/Registro/Registro.jsx";
import { Contacto } from "./pages/Contacto/Contacto.jsx";
import { Tabla } from "./pages/Tabla/Tabla.jsx";

export function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Inicio />} />
        <Route path="servicios" element={<Servicios />} />
        <Route path="registro" element={<Registro />} />
        <Route path="contacto" element={<Contacto />} />
        <Route path="tabla" element={<Tabla />} />
        <Route path="*" element={<Inicio />} />
      </Route>
    </Routes>
  );
}
