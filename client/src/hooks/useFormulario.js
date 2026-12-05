import { useState } from "react";

export function validarCampo(reglas, campo, valores) {
  return reglas[campo]?.(valores[campo], valores) ?? "";
}

export function validarTodo(reglas, valores) {
  return Object.fromEntries(Object.keys(reglas).map((campo) => [campo, validarCampo(reglas, campo, valores)]));
}

export function useFormulario(valoresIniciales, reglas) {
  const [valores, setValores] = useState(valoresIniciales);
  const [errores, setErrores] = useState({});

  function manejarCambio(evento) {
    const { name, value } = evento.target;
    const siguientes = { ...valores, [name]: value };
    setValores(siguientes);
    if (errores[name] !== undefined) setErrores({ ...errores, [name]: validarCampo(reglas, name, siguientes) });
  }
  function manejarSalida(evento) {
    const { name } = evento.target;
    setErrores({ ...errores, [name]: validarCampo(reglas, name, valores) });
  }
  function validarFormulario() {
    const resultado = validarTodo(reglas, valores);
    setErrores(resultado);
    return Object.values(resultado).every((mensaje) => mensaje === "");
  }
  function cargarValores(nuevos) {
    setValores({ ...valoresIniciales, ...nuevos });
    setErrores({});
  }
  function reiniciar() {
    cargarValores(valoresIniciales);
  }
  return { valores, errores, setErrores, manejarCambio, manejarSalida, validarFormulario, cargarValores, reiniciar };
}
