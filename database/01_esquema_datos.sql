-- DDL 
DROP SCHEMA IF EXISTS academia CASCADE; 

CREATE SCHEMA academia; 

SET search_path TO academia; 

--- Tablas maestras ---- 

CREATE TABLE carrera ( 

    id_carrera   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 

    nombre       VARCHAR(100) NOT NULL UNIQUE 

); 

CREATE TABLE categoria ( 

    id_categoria INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 

    nombre       VARCHAR(60)  NOT NULL UNIQUE, 

    descripcion  VARCHAR(200) 

); 

----- Estudiante ---- 

CREATE TABLE estudiante ( 

    id_estudiante     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 

    dni               CHAR(8)      NOT NULL UNIQUE, 

    codigo_utp        VARCHAR(10)  UNIQUE, 

    nombres           VARCHAR(80)  NOT NULL, 

    apellido_paterno  VARCHAR(50)  NOT NULL, 

    apellido_materno  VARCHAR(50), 

    fecha_nacimiento  DATE         NOT NULL, 

    genero            CHAR(1)      NOT NULL, 

    correo            VARCHAR(120) NOT NULL UNIQUE, 

    telefono          VARCHAR(15), 

    distrito          VARCHAR(60), 

    id_carrera        INT, 

    tipo_alumno       VARCHAR(15)  NOT NULL DEFAULT 'ESTUDIANTE_UTP', 

    nivel_academico   VARCHAR(15)  NOT NULL DEFAULT 'UNIVERSITARIO', 

    fecha_registro    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP, 

    CONSTRAINT fk_est_carrera FOREIGN KEY (id_carrera) REFERENCES carrera (id_carrera), 

    CONSTRAINT ck_est_dni     CHECK (dni ~ '^[0-9]{8}$'), 

    CONSTRAINT ck_est_nac     CHECK (fecha_nacimiento < CURRENT_DATE), 

    CONSTRAINT ck_est_genero  CHECK (genero IN ('M','F','O')), 

    CONSTRAINT ck_est_correo  CHECK (correo LIKE '%_@_%.__%'), 

    CONSTRAINT ck_est_tipo    CHECK (tipo_alumno IN ('ESTUDIANTE_UTP','EGRESADO','EXTERNO')), 

    CONSTRAINT ck_est_nivel   CHECK (nivel_academico IN ('SECUNDARIA','TECNICO','UNIVERSITARIO','POSGRADO')), 

    

    CONSTRAINT ck_est_utp CHECK (tipo_alumno <> 'ESTUDIANTE_UTP' 

                                 OR (codigo_utp IS NOT NULL AND id_carrera IS NOT NULL)) 

); 

----- Catálogo ----- 

CREATE TABLE curso ( 

    id_curso         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 

    codigo           VARCHAR(10)  NOT NULL UNIQUE, 

    nombre           VARCHAR(120) NOT NULL, 

    descripcion      TEXT, 

    id_categoria     INT          NOT NULL, 

    nivel            VARCHAR(15)  NOT NULL, 

    duracion_semanas SMALLINT     NOT NULL, 

    modalidad        VARCHAR(12)  NOT NULL, 

    costo            NUMERIC(8,2) NOT NULL DEFAULT 0, 

    estado           VARCHAR(10)  NOT NULL DEFAULT 'ACTIVO', 

    CONSTRAINT fk_curso_cat   FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria), 

    CONSTRAINT ck_curso_nivel CHECK (nivel IN ('PRINCIPIANTE','INTERMEDIO','AVANZADO')), 

    CONSTRAINT ck_curso_dur   CHECK (duracion_semanas > 0), 

    CONSTRAINT ck_curso_mod   CHECK (modalidad IN ('PRESENCIAL','VIRTUAL','HIBRIDO')), 

    CONSTRAINT ck_curso_costo CHECK (costo >= 0), 

    CONSTRAINT ck_curso_est   CHECK (estado IN ('ACTIVO','INACTIVO')) 

); 

CREATE TABLE curso_prerrequisito ( 

    id_curso            INT NOT NULL, 

    id_curso_requisito  INT NOT NULL, 

    PRIMARY KEY (id_curso, id_curso_requisito), 

    CONSTRAINT fk_pre_curso FOREIGN KEY (id_curso)           REFERENCES curso (id_curso), 

    CONSTRAINT fk_pre_req   FOREIGN KEY (id_curso_requisito) REFERENCES curso (id_curso), 

    CONSTRAINT ck_pre_dif   CHECK (id_curso <> id_curso_requisito) 

); 

CREATE TABLE seccion ( 

    id_seccion     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 

    id_curso       INT         NOT NULL, 

    codigo_seccion VARCHAR(5)  NOT NULL, 

    fecha_inicio   DATE        NOT NULL, 

    fecha_fin      DATE        NOT NULL, 

    vacantes       SMALLINT    NOT NULL, 

    estado         VARCHAR(12) NOT NULL DEFAULT 'ABIERTA', 

    CONSTRAINT fk_sec_curso  FOREIGN KEY (id_curso) REFERENCES curso (id_curso), 

    CONSTRAINT uq_sec        UNIQUE (id_curso, codigo_seccion), 

    CONSTRAINT ck_sec_fechas CHECK (fecha_fin > fecha_inicio), 

    CONSTRAINT ck_sec_vac    CHECK (vacantes > 0), 

    CONSTRAINT ck_sec_est    CHECK (estado IN ('ABIERTA','CERRADA','FINALIZADA')) 

); 

----- Matrícula e inscripción ----- 

CREATE TABLE inscripcion ( 

    id_inscripcion    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 

    id_estudiante     INT          NOT NULL, 

    id_seccion        INT          NOT NULL, 

    fecha_inscripcion TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP, 

    estado            VARCHAR(12)  NOT NULL DEFAULT 'PENDIENTE', 

    medio_pago        VARCHAR(15), 

    monto_pagado      NUMERIC(8,2) NOT NULL DEFAULT 0, 

    CONSTRAINT fk_ins_est  FOREIGN KEY (id_estudiante) REFERENCES estudiante (id_estudiante), 

    CONSTRAINT fk_ins_sec  FOREIGN KEY (id_seccion)    REFERENCES seccion (id_seccion), 

    CONSTRAINT uq_ins      UNIQUE (id_estudiante, id_seccion), 

    CONSTRAINT ck_ins_est  CHECK (estado IN ('PENDIENTE','CONFIRMADA','CANCELADA','COMPLETADA')), 

    CONSTRAINT ck_ins_pago CHECK (medio_pago IN ('TARJETA','YAPE','PLIN','TRANSFERENCIA','EFECTIVO')), 

    CONSTRAINT ck_ins_monto CHECK (monto_pagado >= 0) 

); 

 

CREATE TABLE calificacion ( 

    id_calificacion INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 

    id_inscripcion  INT          NOT NULL, 

    tipo_evaluacion VARCHAR(30)  NOT NULL, 

    nota            NUMERIC(4,2) NOT NULL, 

    fecha_registro  DATE         NOT NULL DEFAULT CURRENT_DATE, 

    CONSTRAINT fk_cal_ins  FOREIGN KEY (id_inscripcion) REFERENCES inscripcion (id_inscripcion) 

                           ON DELETE CASCADE, 

    CONSTRAINT ck_cal_nota CHECK (nota BETWEEN 0 AND 20) 

); 

----- Contacto --- 

CREATE TABLE contacto ( 

    id_contacto     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 

    id_estudiante   INT, 

    id_curso        INT, 

    nombre_completo VARCHAR(120) NOT NULL, 

    correo          VARCHAR(120) NOT NULL, 

    telefono        VARCHAR(15), 

    canal           VARCHAR(15)  NOT NULL, 

    mensaje         TEXT, 

    fecha_contacto  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP, 

    estado          VARCHAR(12)  NOT NULL DEFAULT 'NUEVO', 

    CONSTRAINT fk_con_est   FOREIGN KEY (id_estudiante) REFERENCES estudiante (id_estudiante), 

    CONSTRAINT fk_con_curso FOREIGN KEY (id_curso)      REFERENCES curso (id_curso), 

    CONSTRAINT ck_con_canal CHECK (canal IN ('WEB','TELEFONO','REDES','PRESENCIAL')), 

    CONSTRAINT ck_con_est   CHECK (estado IN ('NUEVO','ATENDIDO','CONVERTIDO')) 

); 

----- Índices (además de los de PK/UNIQUE) ---- 

CREATE INDEX idx_estudiante_apellido ON estudiante (apellido_paterno, apellido_materno); 

CREATE INDEX idx_estudiante_carrera  ON estudiante (id_carrera); 

CREATE INDEX idx_curso_categoria     ON curso (id_categoria); 

CREATE INDEX idx_seccion_curso       ON seccion (id_curso); 

CREATE INDEX idx_inscripcion_seccion ON inscripcion (id_seccion); 

CREATE INDEX idx_inscripcion_estado  ON inscripcion (estado); 

CREATE INDEX idx_calificacion_ins    ON calificacion (id_inscripcion); 

CREATE INDEX idx_contacto_correo     ON contacto (correo); 

-- DML 

SET search_path TO academia; 

 

INSERT INTO carrera (nombre) VALUES 

 ('Ingeniería de Sistemas e Informática'),   -- 1 

 ('Ingeniería Industrial'),                  -- 2 

 ('Administración de Empresas'),             -- 3 

 ('Diseño Gráfico'),                         -- 4 

 ('Marketing');                              -- 5 

 

INSERT INTO categoria (nombre, descripcion) VALUES 

 ('Programación', 'Desarrollo de software y web'),   -- 1 

 ('Diseño',       'Diseño gráfico y experiencia de usuario'), -- 2 

 ('Marketing',    'Marketing y comunicación digital'),        -- 3 

 ('Negocios',     'Gestión y emprendimiento'),                -- 4 

 ('Idiomas',      'Idiomas con enfoque profesional');         -- 5 

 

INSERT INTO estudiante (dni, codigo_utp, nombres, apellido_paterno, apellido_materno, 

                        fecha_nacimiento, genero, correo, telefono, distrito, 

                        id_carrera, tipo_alumno, nivel_academico) VALUES 

 ('70123456','U20210001','Carlos','Ramírez','Soto','2002-03-14','M','u20210001@utp.edu.pe','987654321','San Juan de Lurigancho',1,'ESTUDIANTE_UTP','UNIVERSITARIO'), 

 ('70234567','U20210002','Lucía','Fernández','Cruz','2001-07-22','F','u20210002@utp.edu.pe','986543210','Comas',1,'ESTUDIANTE_UTP','UNIVERSITARIO'), 

 ('70345678','U20220003','Miguel','Quispe','Huamán','2003-01-09','M','u20220003@utp.edu.pe','985432109','Ate',2,'ESTUDIANTE_UTP','UNIVERSITARIO'), 

 ('70456789','U20220004','Andrea','Torres','Vega','2002-11-30','F','u20220004@utp.edu.pe','984321098','Los Olivos',3,'ESTUDIANTE_UTP','UNIVERSITARIO'), 

 ('70567890','U20230005','Jorge','Salazar','Díaz','2004-05-18','M','u20230005@utp.edu.pe','983210987','Villa El Salvador',4,'ESTUDIANTE_UTP','UNIVERSITARIO'), 

 ('70678901','U20230006','Valeria','Mendoza','Paredes','2003-09-02','F','u20230006@utp.edu.pe','982109876','Surco',5,'ESTUDIANTE_UTP','UNIVERSITARIO'), 

 ('70789012','U20200007','Diego','Rojas','Calderón','2001-12-25','M','u20200007@utp.edu.pe','981098765','Callao',2,'ESTUDIANTE_UTP','UNIVERSITARIO'), 

 ('70890123',NULL,'Camila','Flores','Reyes','1998-04-11','F','camila.flores@gmail.com','980987654','Miraflores',NULL,'EGRESADO','UNIVERSITARIO'), 

 ('70901234',NULL,'Renzo','Castillo','Núñez','1996-08-05','M','renzo.castillo@gmail.com','979876543','San Borja',NULL,'EGRESADO','POSGRADO'), 

 ('71012345',NULL,'Sofía','Vargas','Linares','1999-02-17','F','sofia.vargas@hotmail.com','978765432','Lince',NULL,'EXTERNO','TECNICO'); 

 

INSERT INTO curso (codigo, nombre, descripcion, id_categoria, nivel, duracion_semanas, modalidad, costo) VALUES 

 ('PRG-101','Python desde Cero','Fundamentos de programación con Python',1,'PRINCIPIANTE',8,'VIRTUAL',250.00),      -- 1 

 ('PRG-201','Desarrollo Web Frontend','HTML, CSS y JavaScript',1,'INTERMEDIO',12,'HIBRIDO',350.00),                    -- 2 

 ('DIS-101','Diseño UX/UI','Principios de experiencia e interfaz de usuario',2,'PRINCIPIANTE',10,'VIRTUAL',300.00),    -- 3 

 ('MKT-201','Marketing Digital','Estrategias en redes y publicidad digital',3,'INTERMEDIO',8,'VIRTUAL',200.00),        -- 4 

 ('NEG-201','Gestión de Proyectos','Planificación y control de proyectos',4,'INTERMEDIO',16,'PRESENCIAL',450.00),      -- 5 

 ('IDI-101','Inglés Técnico','Inglés para entornos profesionales',5,'PRINCIPIANTE',12,'VIRTUAL',180.00);              -- 6 

 

INSERT INTO curso_prerrequisito (id_curso, id_curso_requisito) VALUES (2, 1); 

 

INSERT INTO seccion (id_curso, codigo_seccion, fecha_inicio, fecha_fin, vacantes) VALUES 

 (1,'S01','2026-11-02','2026-12-27',30),   -- 1 

 (1,'S02','2026-11-09','2027-01-03',25),   -- 2 

 (2,'S01','2026-11-02','2027-01-24',25),   -- 3 

 (3,'S01','2026-11-16','2027-01-24',20),   -- 4 

 (4,'S01','2026-11-02','2026-12-27',40),   -- 5 

 (5,'S01','2026-11-09','2027-02-28',30),   -- 6 

 (6,'S01','2026-11-02','2027-01-24',35),   -- 7 

 (2,'S02','2026-11-23','2027-02-14',25);   -- 8 

 

INSERT INTO inscripcion (id_estudiante, id_seccion, estado, medio_pago, monto_pagado) VALUES 

 (1,1,'CONFIRMADA','TARJETA',250.00),       -- 1 

 (1,4,'CONFIRMADA','YAPE',300.00),          -- 2 

 (2,1,'CONFIRMADA','YAPE',250.00),          -- 3 

 (2,3,'PENDIENTE','PLIN',0),                -- 4 

 (3,2,'CONFIRMADA','TARJETA',250.00),       -- 5 

 (3,5,'CONFIRMADA','TRANSFERENCIA',200.00), -- 6 

 (4,5,'COMPLETADA','TARJETA',200.00),       -- 7 

 (4,7,'CONFIRMADA','YAPE',180.00),          -- 8 

 (5,6,'CONFIRMADA','TRANSFERENCIA',450.00), -- 9 

 (6,3,'CONFIRMADA','TARJETA',350.00),       -- 10 

 (7,4,'CANCELADA','EFECTIVO',0),            -- 11 

 (7,7,'CONFIRMADA','PLIN',180.00),          -- 12 

 (8,1,'CONFIRMADA','TARJETA',250.00),       -- 13 

 (9,6,'CONFIRMADA','TARJETA',450.00),       -- 14 

 (10,5,'PENDIENTE','YAPE',0),               -- 15 

 (10,2,'CONFIRMADA','YAPE',250.00);         -- 16 

 

INSERT INTO calificacion (id_inscripcion, tipo_evaluacion, nota) VALUES 

 (7,'Examen parcial',16.00), 

 (7,'Examen final',17.00), 

 (7,'Proyecto final',18.00), 

 (1,'Práctica 1',15.00), 

 (1,'Examen parcial',14.00), 

 (3,'Práctica 1',17.00), 

 (5,'Práctica 1',13.50); 

 

INSERT INTO contacto (id_estudiante, id_curso, nombre_completo, correo, telefono, canal, mensaje, estado) VALUES 

 (NULL,3,'Paola Medina','paola.medina@gmail.com','975123456','WEB','¿El curso de UX/UI incluye certificado?','NUEVO'), 

 (NULL,1,'Luis Paredes','luis.paredes@gmail.com','974234567','REDES','¿Hay descuento para egresados?','ATENDIDO'), 

 (10,6,'Sofía Vargas Linares','sofia.vargas@hotmail.com','978765432','WEB','Consulta sobre horarios de Inglés Técnico','CONVERTIDO'), 

 (NULL,5,'Marco Gutiérrez','marco.gutierrez@gmail.com',NULL,'TELEFONO','Información sobre Gestión de Proyectos','NUEVO'); 

------------------------------------------------------------------------------------------------------------- 