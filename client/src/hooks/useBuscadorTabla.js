import { useMemo, useState } from "react";
import { filtrarCursos, filtrarPorCategoria } from "../utils/tabla.js";

export function useBuscadorTabla(cursos) {
  const [texto, setTexto] = useState("");
  const [idCategoria, setIdCategoria] = useState(null);
  const filtrados = useMemo(() => filtrarPorCategoria(filtrarCursos(cursos ?? [], texto), idCategoria), [cursos, texto, idCategoria]);
  return { texto, setTexto, idCategoria, setIdCategoria, filtrados };
}
