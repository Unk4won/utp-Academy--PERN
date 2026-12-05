import { useEffect, useState } from "react";

export function useModal() {
  const [abierto, setAbierto] = useState(false);
  useEffect(() => {
    if (!abierto) return undefined;
    const alPresionar = (evento) => evento.key === "Escape" && setAbierto(false);
    document.addEventListener("keydown", alPresionar);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alPresionar);
      document.body.style.overflow = "";
    };
  }, [abierto]);
  return { abierto, abrir: () => setAbierto(true), cerrar: () => setAbierto(false) };
}
