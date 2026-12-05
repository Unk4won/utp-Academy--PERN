import { useTabla } from "./useTabla.js";
import { BannerInterior } from "../../components/BannerInterior.jsx";
import { HerramientasTabla } from "../../components/HerramientasTabla.jsx";
import { TablaCursos } from "../../components/TablaCursos.jsx";
import { TarjetaKpi } from "../../components/TarjetaKpi.jsx";
import { GraficoBarras } from "../../components/GraficoBarras.jsx";
import { PanelSecciones } from "../../components/PanelSecciones.jsx";
import { MensajeResultado } from "../../components/MensajeResultado.jsx";
import { LlamadoAccion } from "../../components/LlamadoAccion.jsx";
import { EstadoCarga } from "../../components/EstadoCarga.jsx";
import { formatearMoneda } from "../../utils/formato.js";

export function Tabla() {
  const t = useTabla();
  const resumen = t.resumen.datos;
  return (
    <>
      <BannerInterior titulo="Directorio Académico" texto="Consulta el estado actual de nuestros programas y asignaturas disponibles." />
      <section className="seccion-tabla">
        <div className="intro-tabla">
          <h2>Programación de Cursos y Módulos</h2>
          <p>Listado oficial de cursos activos y próximos ciclos académicos diseñados para estudiantes de UTP Academia.</p>
        </div>
        <HerramientasTabla texto={t.buscador.texto} onTexto={t.buscador.setTexto} onExportar={t.exportar} />
        <MensajeResultado resultado={t.resultado} />
        <EstadoCarga cargando={t.cursos.cargando} error={t.cursos.error}>
          <TablaCursos cursos={t.buscador.filtrados} />
        </EstadoCarga>
      </section>
      <section className="resumen">
        <h2 className="titulo-seccion">Resumen de Inscripciones</h2>
        <EstadoCarga cargando={t.resumen.cargando} error={t.resumen.error}>
          <div className="kpis">
            <TarjetaKpi valor={resumen?.totalInscripciones} etiqueta="Inscripciones registradas" />
            <TarjetaKpi valor={resumen?.cursoMasSolicitado?.curso ?? "—"} etiqueta="Curso más solicitado" />
            <TarjetaKpi valor={formatearMoneda(resumen?.ingresosTotales ?? 0)} etiqueta="Ingresos" />
          </div>
          <GraficoBarras filas={resumen?.porCurso ?? []} />
        </EstadoCarga>
      </section>
      <section className="seccion-tabla">
        <div className="intro-tabla"><h2>Secciones y vacantes</h2></div>
        <EstadoCarga cargando={t.secciones.cargando} error={t.secciones.error}>
          <PanelSecciones secciones={t.secciones.datos ?? []} onCerrar={t.cerrarSeccion} />
        </EstadoCarga>
      </section>
      <LlamadoAccion titulo="¿Encontraste el curso ideal?" texto="Regístrate ahora y asegura tu vacante en el próximo ciclo académico." enlace="/registro" etiqueta="Registrarme Ahora" />
    </>
  );
}
