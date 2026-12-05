import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export function useMenuMovil() {
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setAbierto(false), [pathname]);
  return { abierto, alternar: () => setAbierto((valor) => !valor), cerrar: () => setAbierto(false) };
}
