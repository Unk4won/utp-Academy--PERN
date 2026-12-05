import { useRegistro } from "./useRegistro.js";
import { BannerInterior } from "../../components/BannerInterior.jsx";
import { FormularioEstudiante } from "../../components/FormularioEstudiante.jsx";
import { ListaInscripciones } from "../../components/ListaInscripciones.jsx";
import { AvisoEdicion } from "../../components/AvisoEdicion.jsx";
import { MensajeResultado } from "../../components/MensajeResultado.jsx";
import { BeneficiosRegistro } from "../../components/BeneficiosRegistro.jsx";
import { EstadoCarga } from "../../components/EstadoCarga.jsx";

export function Registro() {
  const r = useRegistro();
  const cargando = r.carreras.cargando || r.secciones.cargando;
  const error = r.carreras.error || r.secciones.error;
  return (
    <>
      <BannerInterior titulo="Registro de Estudiantes" texto="Completa el formulario para inscribirte en los cursos de UTP Academia." />
      <section className="contacto">
        <div className="grid-contacto grid-registro">
          <div className="carta-contacto">
            <h2>Formulario de Inscripción</h2>
            {r.estudiante && <AvisoEdicion estudiante={r.estudiante} onCancelar={r.cancelarEdicion} />}
            <EstadoCarga cargando={cargando} error={error}>
              <FormularioEstudiante key={r.estudiante?.idEstudiante ?? "nuevo"} carreras={r.carreras.datos ?? []} secciones={r.secciones.datos ?? []} estudiante={r.estudiante} erroresServidor={r.erroresServidor} onEnviar={r.enviar} onEliminar={r.eliminarEstudiante} />
            </EstadoCarga>
            <MensajeResultado resultado={r.resultado} />
            <EstadoCarga cargando={r.inscripciones.cargando} error={r.inscripciones.error}>
              <ListaInscripciones inscripciones={r.inscripciones.datos ?? []} onEditar={r.editar} onCancelar={r.cancelarInscripcion} onEliminar={r.eliminarInscripcion} />
            </EstadoCarga>
          </div>
          <BeneficiosRegistro />
        </div>
      </section>
    </>
  );
}
