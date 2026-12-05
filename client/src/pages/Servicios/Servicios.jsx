import { useState } from "react";
import { useApi } from "../../hooks/useApi.js";
import { useModal } from "../../hooks/useModal.js";
import { useBuscadorTabla } from "../../hooks/useBuscadorTabla.js";
import { pedirCursos, pedirCurso } from "../../api/cursos.js";
import { pedirCategorias } from "../../api/catalogos.js";
import { BannerInterior } from "../../components/BannerInterior.jsx";
import { FiltrosCategoria } from "../../components/FiltrosCategoria.jsx";
import { TarjetaCurso } from "../../components/TarjetaCurso.jsx";
import { ModalCurso } from "../../components/ModalCurso.jsx";
import { SeccionTestimonios } from "../../components/SeccionTestimonios.jsx";
import { LlamadoAccion } from "../../components/LlamadoAccion.jsx";
import { EstadoCarga } from "../../components/EstadoCarga.jsx";

export function Servicios() {
  const cursos = useApi(pedirCursos, []);
  const categorias = useApi(pedirCategorias, []);
  const buscador = useBuscadorTabla(cursos.datos);
  const [idSeleccionado, setIdSeleccionado] = useState(null);
  const detalle = useApi(() => (idSeleccionado ? pedirCurso(idSeleccionado) : Promise.resolve(null)), [idSeleccionado]);
  const modal = useModal();
  function verDetalle(idCurso) {
    setIdSeleccionado(idCurso);
    modal.abrir();
  }
  return (
    <>
      <BannerInterior titulo="Nuestros Cursos y Servicios" texto="Elige la formación tecnológica y profesional que impulse tu carrera al siguiente nivel." />
      <FiltrosCategoria categorias={categorias.datos ?? []} seleccionada={buscador.idCategoria} onSeleccionar={buscador.setIdCategoria} />
      <section className="cursos cursos-blanco">
        <div className="contenedor-cursos">
          <EstadoCarga cargando={cursos.cargando} error={cursos.error}>
            <div className="grid-cursos">
              {buscador.filtrados.map((curso) => <TarjetaCurso key={curso.idCurso} curso={curso} onVerDetalle={verDetalle} />)}
            </div>
          </EstadoCarga>
        </div>
      </section>
      <ModalCurso abierto={modal.abierto} curso={detalle.datos} cargando={detalle.cargando} error={detalle.error} onCerrar={modal.cerrar} />
      <SeccionTestimonios />
      <LlamadoAccion titulo="¿Quieres inscribirte a un curso?" texto="Completa tu registro en pocos minutos y comienza a transformar tu futuro profesional." enlace="/registro" etiqueta="Ir al Registro" />
    </>
  );
}
