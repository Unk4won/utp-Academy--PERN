import express from "express";

export function crearClienteEstatico(rutaDist) {
  return express.static(rutaDist);
}

export function crearFallbackSpa(rutaIndice) {
  return (req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    return res.sendFile(rutaIndice);
  };
}
