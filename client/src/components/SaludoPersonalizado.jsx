import { useState } from "react";
import { obtenerSaludo } from "../utils/saludo.js";

export function SaludoPersonalizado() {
  const [nombre, setNombre] = useState("");
  function personalizar() {
    const ingresado = window.prompt("¿Cómo te llamas?", nombre);
    if (ingresado !== null) setNombre(ingresado.trim());
  }
  const saludo = obtenerSaludo(new Date().getHours());
  return (
    <>
      <button type="button" className="boton boton-contorno" onClick={personalizar}>Personalizar saludo</button>
      <p className="saludo" aria-live="polite">{nombre ? `${saludo} ${nombre}` : saludo}</p>
    </>
  );
}
