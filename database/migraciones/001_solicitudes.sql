ALTER TABLE asesor ADD COLUMN id_programa INT REFERENCES programa(id_programa);

CREATE TABLE solicitud (
    id_solicitud     SERIAL PRIMARY KEY,
    tipo             VARCHAR(4)  NOT NULL CHECK (tipo IN ('ALTA','BAJA')),
    estatus          VARCHAR(10) NOT NULL DEFAULT 'PENDIENTE'
                     CHECK (estatus IN ('PENDIENTE','APROBADA','RECHAZADA')),
    id_asesor        INT NOT NULL REFERENCES asesor(id_asesor),
    matricula        VARCHAR(20) NOT NULL,
    nombre_alumno    VARCHAR(150),
    correo_alumno    VARCHAR(150),
    id_subprograma   INT REFERENCES subprograma(id_subprograma),
    id_alumno        INT REFERENCES alumno(id_alumno),
    motivo           TEXT,
    ruta_archivo     TEXT,
    nombre_original  VARCHAR(255),
    tamano_bytes     INT,
    creada_en        TIMESTAMP NOT NULL DEFAULT now(),
    resuelta_en      TIMESTAMP,
    id_admin         INT REFERENCES administrador(id_admin),
    comentario_admin TEXT
);

CREATE UNIQUE INDEX ux_solicitud_pendiente
    ON solicitud (matricula) WHERE estatus = 'PENDIENTE';
