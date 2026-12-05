import { HTTP } from "../constantes.js";

export class ErrorAplicacion extends Error {
  constructor(mensaje, estado, detalle = null) {
    super(mensaje);
    this.name = this.constructor.name;
    this.estado = estado;
    this.detalle = detalle;
  }
}

export class ErrorNoEncontrado extends ErrorAplicacion {
  constructor(recurso, id) {
    const sufijo = id === undefined ? "" : ` con id ${id}`;
    super(`No existe ${recurso}${sufijo}.`, HTTP.NO_ENCONTRADO);
  }
}

export class ErrorConflicto extends ErrorAplicacion {
  constructor(mensaje, detalle) {
    super(mensaje, HTTP.CONFLICTO, detalle);
  }
}

export class ErrorValidacion extends ErrorAplicacion {
  constructor(detalle) {
    super("Los datos enviados no son válidos.", HTTP.VALIDACION, detalle);
  }
}

export class ErrorServicioNoDisponible extends ErrorAplicacion {
  constructor(mensaje = "La base de datos no está disponible.") {
    super(mensaje, HTTP.NO_DISPONIBLE);
  }
}
