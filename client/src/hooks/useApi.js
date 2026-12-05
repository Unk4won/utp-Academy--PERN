import { useCallback, useEffect, useState } from "react";

const ESTADO_INICIAL = { datos: null, cargando: true, error: null };

export function useApi(solicitud, dependencias) {
  const [estado, setEstado] = useState(ESTADO_INICIAL);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let vigente = true;
    setEstado((previo) => ({ ...previo, cargando: true, error: null }));
    solicitud()
      .then((datos) => vigente && setEstado({ datos, cargando: false, error: null }))
      .catch((error) => vigente && setEstado({ datos: null, cargando: false, error }));
    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, version]);
  const recargar = useCallback(() => setVersion((n) => n + 1), []);
  return { ...estado, recargar };
}
