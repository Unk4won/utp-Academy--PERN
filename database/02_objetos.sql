SET search_path TO academia;

-- 01: vacantes disponibles por sección (RF05)

CREATE OR REPLACE VIEW v_vacantes_seccion AS

SELECT s.id_seccion,

       c.codigo AS codigo_curso,

       c.nombre                      AS curso,

       s.codigo_seccion,

       s.fecha_inicio,

       s.vacantes                    AS vacantes_totales,

       COUNT(i.id_inscripcion)       AS inscritos,

       s.vacantes - COUNT(i.id_inscripcion) AS vacantes_disponibles,

       s.estado

FROM   seccion s

JOIN   curso c ON c.id_curso = s.id_curso

LEFT JOIN inscripcion i ON i.id_seccion = s.id_seccion

                       AND i.estado IN ('PENDIENTE','CONFIRMADA','COMPLETADA')

GROUP BY s.id_seccion, c.codigo, c.nombre, s.codigo_seccion,

         s.fecha_inicio, s.vacantes, s.estado;

-- 02: historial académico por estudiante (RF07)

CREATE OR REPLACE VIEW v_historial_academico AS

SELECT e.id_estudiante,

       e.dni,

       e.nombres || ' ' || e.apellido_paterno AS estudiante,

       c.nombre            AS curso,

       s.codigo_seccion,

       i.estado            AS estado_inscripcion,

       COUNT(cal.id_calificacion)  AS evaluaciones,

       ROUND(AVG(cal.nota), 2)     AS promedio

FROM   inscripcion i

JOIN   estudiante e ON e.id_estudiante = i.id_estudiante

JOIN   seccion    s ON s.id_seccion    = i.id_seccion

JOIN   curso      c ON c.id_curso      = s.id_curso

LEFT JOIN calificacion cal ON cal.id_inscripcion = i.id_inscripcion

GROUP BY e.id_estudiante, e.dni, e.nombres, e.apellido_paterno,

         c.nombre, s.codigo_seccion, i.estado;

-- 03: resumen de ingresos e inscripciones por curso (gerencial)

CREATE OR REPLACE VIEW v_resumen_cursos AS

SELECT c.id_curso,

       c.nombre                       AS curso,

       cat.nombre                     AS categoria,

       COUNT(i.id_inscripcion)        AS inscripciones,

       COALESCE(SUM(i.monto_pagado),0) AS ingresos

FROM   curso c

JOIN   categoria cat ON cat.id_categoria = c.id_categoria

LEFT JOIN seccion s     ON s.id_curso = c.id_curso

LEFT JOIN inscripcion i ON i.id_seccion = s.id_seccion

                       AND i.estado <> 'CANCELADA'

GROUP BY c.id_curso, c.nombre, cat.nombre;

-- PROCEDIMIENTO 01: inscribir estudiante validando sección abierta, duplicidad y vacantes

-- (RF05, RF06). El FOR UPDATE bloquea la sección y evita sobreventa bajo concurrencia.

CREATE OR REPLACE PROCEDURE sp_inscribir_estudiante(

    p_id_estudiante  INT,

    p_id_seccion     INT,

    p_medio_pago     VARCHAR,

    p_monto          NUMERIC,

    INOUT p_id_inscripcion INT DEFAULT NULL

)

LANGUAGE plpgsql

AS $$

DECLARE

    v_vacantes INT;

    v_estado   VARCHAR(12);

    v_ocupadas INT;

BEGIN

    SELECT vacantes, estado

      INTO v_vacantes, v_estado

      FROM seccion

     WHERE id_seccion = p_id_seccion

       FOR UPDATE;

    IF NOT FOUND THEN

        RAISE EXCEPTION 'La sección % no existe.', p_id_seccion;

    END IF;

    IF v_estado <> 'ABIERTA' THEN

        RAISE EXCEPTION 'La sección % no está abierta para inscripciones.', p_id_seccion;

    END IF;

    IF EXISTS (SELECT 1 FROM inscripcion

               WHERE id_estudiante = p_id_estudiante AND id_seccion = p_id_seccion) THEN

        RAISE EXCEPTION 'El estudiante % ya está inscrito en la sección %.',

                        p_id_estudiante, p_id_seccion;

    END IF;

    SELECT COUNT(*) INTO v_ocupadas

      FROM inscripcion

     WHERE id_seccion = p_id_seccion

       AND estado IN ('PENDIENTE','CONFIRMADA','COMPLETADA');

    IF v_ocupadas >= v_vacantes THEN

        RAISE EXCEPTION 'No hay vacantes disponibles en la sección %.', p_id_seccion;

    END IF;

    INSERT INTO inscripcion (id_estudiante, id_seccion, estado, medio_pago, monto_pagado)

    VALUES (p_id_estudiante, p_id_seccion, 'CONFIRMADA', p_medio_pago, p_monto)

    RETURNING id_inscripcion INTO p_id_inscripcion;

END;

$$;

-- PROCEDIMIENTO 02: cerrar una sección al terminar el dictado (RF07)

-- Marca la sección como FINALIZADA y pasa a COMPLETADA las inscripciones

-- confirmadas que tienen al menos una nota registrada.

CREATE OR REPLACE PROCEDURE sp_cerrar_seccion(p_id_seccion INT)

LANGUAGE plpgsql

AS $$

DECLARE

    v_estado      VARCHAR(12);

    v_completadas INT;

BEGIN

    SELECT estado INTO v_estado

      FROM seccion

     WHERE id_seccion = p_id_seccion

       FOR UPDATE;

    IF NOT FOUND THEN

        RAISE EXCEPTION 'La sección % no existe.', p_id_seccion;

    END IF;

    IF v_estado = 'FINALIZADA' THEN

        RAISE EXCEPTION 'La sección % ya fue cerrada.', p_id_seccion;

    END IF;

    UPDATE inscripcion i

       SET estado = 'COMPLETADA'

     WHERE i.id_seccion = p_id_seccion

       AND i.estado = 'CONFIRMADA'

       AND EXISTS (SELECT 1 FROM calificacion c WHERE c.id_inscripcion = i.id_inscripcion);

    GET DIAGNOSTICS v_completadas = ROW_COUNT;

    UPDATE seccion SET estado = 'FINALIZADA' WHERE id_seccion = p_id_seccion;

    RAISE NOTICE 'Sección % cerrada. Inscripciones completadas: %', p_id_seccion, v_completadas;

END;

$$;
