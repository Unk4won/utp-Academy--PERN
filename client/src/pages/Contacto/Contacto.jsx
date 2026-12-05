import { useState } from "react";
import { pedirContacto } from "../../api/contactos.js";
import { BannerInterior } from "../../components/BannerInterior.jsx";
import { InformacionInstitucional } from "../../components/InformacionInstitucional.jsx";
import { FormularioContacto } from "../../components/FormularioContacto.jsx";
import { MensajeResultado } from "../../components/MensajeResultado.jsx";

export function Contacto() {
  const [resultado, setResultado] = useState(null);
  async function enviar(valores) {
    try {
      await pedirContacto(valores);
      setResultado({ tipo: "exito", texto: "¡Mensaje enviado correctamente! Te responderemos pronto." });
      return true;
    } catch (error) {
      setResultado({ tipo: "error", texto: error.message });
      return false;
    }
  }
  return (
    <>
      <BannerInterior titulo="Contáctanos" texto="Estamos aquí para resolver tus dudas y orientarte en tu camino profesional." />
      <section className="contacto">
        <div className="grid-contacto">
          <InformacionInstitucional />
          <div>
            <FormularioContacto onEnviar={enviar} />
            <MensajeResultado resultado={resultado} />
          </div>
        </div>
      </section>
    </>
  );
}
