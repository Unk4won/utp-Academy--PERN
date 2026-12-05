export function SeccionMultimedia() {
  return (
    <>
      <section className="seccion-video">
        <div className="contenedor-video">
          <h2 className="titulo-seccion">Conoce Nuestra Academia</h2>
          <p>Vive la experiencia de una educación superior moderna y tecnológica.</p>
          <div className="caja-video">
            <video autoPlay muted loop controls>
              <source src="/resources/media/video_promocion_index.mp4" type="video/mp4" />
              Tu navegador no soporta la etiqueta de video.
            </video>
          </div>
        </div>
      </section>
      <section className="seccion-audio">
        <div className="caja-audio">
          <h3>Nuestra Promesa</h3>
          <p className="frase">"En UTP Academia creemos que tu futuro no está limitado. Creemos que tienes el potencial de transformar tus sueños en realidad, por eso estamos aquí."</p>
          <audio controls>
            <source src="/resources/media/audio_presentacion.mp3" type="audio/mpeg" />
            Tu navegador no soporta el elemento de audio.
          </audio>
        </div>
      </section>
    </>
  );
}
