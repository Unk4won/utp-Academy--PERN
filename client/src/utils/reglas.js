import * as v from "./validadores.js";

const TIPO_UTP = "ESTUDIANTE_UTP";
const MENSAJE = Object.freeze({ minimo: 10, maximo: 500 });

export function crearReglasRegistro(hoy) {
  return {
    dni: (valor) => v.validarRequerido(valor) || v.validarDni(valor),
    nombres: v.validarRequerido,
    apellidoPaterno: v.validarRequerido,
    fechaNacimiento: (valor) => v.validarFechaPasada(valor, hoy),
    genero: v.validarRequerido,
    correo: (valor) => v.validarRequerido(valor) || v.validarCorreo(valor),
    telefono: v.validarTelefono,
    codigoUtp: (valor, todos) => (todos.tipoAlumno === TIPO_UTP ? v.validarRequerido(valor) : "") || v.validarCodigoUtp(valor),
    idCarrera: (valor, todos) => (todos.tipoAlumno === TIPO_UTP ? v.validarRequerido(valor) : ""),
  };
}

export function crearReglasContacto() {
  return {
    nombreCompleto: v.validarRequerido,
    correo: (valor) => v.validarRequerido(valor) || v.validarCorreo(valor),
    telefono: v.validarTelefono,
    asunto: v.validarRequerido,
    mensaje: (valor) => v.validarLongitud(valor, MENSAJE.minimo, MENSAJE.maximo),
  };
}
