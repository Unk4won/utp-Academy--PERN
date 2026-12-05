import { z } from "zod";
import { obtenerFechaHoy } from "./reloj.js";

const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const LONGITUD_MAX_CORREO = 120;
const vacioANulo = (valor) => valor || null;

export function textoRequerido(maximo) {
  return z.string({ required_error: "Campo obligatorio" }).trim().min(1, "Campo obligatorio").max(maximo, `Máximo ${maximo} caracteres`);
}

export function textoOpcional(maximo) {
  return z.string().trim().max(maximo, `Máximo ${maximo} caracteres`).nullish().transform(vacioANulo);
}

export function textoEntre(minimo, maximo) {
  return z.string({ required_error: "Campo obligatorio" }).trim().min(minimo, `Mínimo ${minimo} caracteres`).max(maximo, `Máximo ${maximo} caracteres`);
}

export function correo() {
  return z.string({ required_error: "Campo obligatorio" }).trim().toLowerCase().email("Correo inválido").max(LONGITUD_MAX_CORREO);
}

export function dni() {
  return z.string({ required_error: "Campo obligatorio" }).trim().regex(/^\d{8}$/, "El DNI debe tener 8 dígitos");
}

export function telefono() {
  return z.string().trim().regex(/^\d{9}$/, "El teléfono debe tener 9 dígitos").or(z.literal("")).nullish().transform(vacioANulo);
}

export function codigoUtpOpcional() {
  return z.string().trim().toUpperCase().regex(/^U\d{8}$/, "Formato: U más 8 dígitos").or(z.literal("")).nullish().transform(vacioANulo);
}

export function fechaPasada() {
  return z
    .string({ required_error: "Campo obligatorio" })
    .regex(PATRON_FECHA, "Formato AAAA-MM-DD")
    .refine((fecha) => !Number.isNaN(Date.parse(fecha)), "Fecha inexistente")
    .refine((fecha) => fecha < obtenerFechaHoy(), "Debe ser anterior a hoy");
}

export function idPositivo() {
  return z.coerce.number({ invalid_type_error: "Debe ser un entero positivo" }).int("Debe ser un entero positivo").positive("Debe ser un entero positivo");
}

export function idPositivoOpcional() {
  return z.preprocess((valor) => (valor === "" ? null : valor), z.coerce.number().int().positive("Debe ser un entero positivo").nullish().transform((v) => v ?? null));
}

export function enteroConDefecto(minimo, maximo, defecto) {
  return z.coerce.number().int().min(minimo).max(maximo).default(defecto);
}

export function enumerado(valores) {
  return z.enum(valores, { errorMap: () => ({ message: `Debe ser uno de: ${valores.join(", ")}` }) });
}

export function enumeradoOpcional(valores) {
  return z.preprocess((valor) => (valor === "" ? null : valor), enumerado(valores).nullish().transform((v) => v ?? null));
}
