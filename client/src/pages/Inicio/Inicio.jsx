import { useApi } from "../../hooks/useApi.js";
import { pedirCursosPopulares } from "../../api/cursos.js";
import { HeroInicio } from "../../components/HeroInicio.jsx";
import { SaludoPersonalizado } from "../../components/SaludoPersonalizado.jsx";
import { SeccionCaracteristicas } from "../../components/SeccionCaracteristicas.jsx";
import { SeccionMultimedia } from "../../components/SeccionMultimedia.jsx";
import { TarjetaCurso } from "../../components/TarjetaCurso.jsx";
import { LlamadoAccion } from "../../components/LlamadoAccion.jsx";
import { EstadoCarga } from "../../components/EstadoCarga.jsx";

export function Inicio() {
  const populares = useApi(pedirCursosPopulares, []);
  return (
    <>
      <HeroInicio><SaludoPersonalizado /></HeroInicio>
      <SeccionCaracteristicas />
      <SeccionMultimedia />
      <section className="cursos">
        <div className="contenedor-cursos">
          <h2 className="titulo-seccion">Nuestros Cursos Más Populares</h2>
          <EstadoCarga cargando={populares.cargando} error={populares.error}>
            <div className="grid-cursos">
              {populares.datos?.map((curso) => <TarjetaCurso key={curso.idCurso} curso={curso} />)}
            </div>
          </EstadoCarga>
        </div>
      </section>
      <LlamadoAccion titulo="¿Listo para transformar tu carrera?" texto="Únete a nuestra comunidad de estudiantes y potencia tu futuro profesional hoy mismo." enlace="/registro" etiqueta="Registrarme Ahora" />
    </>
  );
}
