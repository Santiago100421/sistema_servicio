CREATE TABLE programa (
    id_programa SERIAL PRIMARY KEY,
    nombre      VARCHAR(150) UNIQUE NOT NULL
);

CREATE TABLE subprograma (
    id_subprograma SERIAL PRIMARY KEY,
    id_programa    INT NOT NULL REFERENCES programa(id_programa),
    nombre         VARCHAR(150) NOT NULL,
    UNIQUE (id_programa, nombre)
);

CREATE TABLE administrador (
    id_admin      SERIAL PRIMARY KEY,
    correo        VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    creado_en     TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT ck_admin_correo CHECK (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE asesor (
    id_asesor SERIAL PRIMARY KEY,
    nombre    VARCHAR(150) NOT NULL,
    correo    VARCHAR(150) UNIQUE NOT NULL,
    CONSTRAINT ck_asesor_correo CHECK (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE coasesor (
    id_coasesor SERIAL PRIMARY KEY,
    nombre      VARCHAR(150) NOT NULL,
    correo      VARCHAR(150) UNIQUE NOT NULL,
    CONSTRAINT ck_coasesor_correo CHECK (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE alumno (
    id_alumno       SERIAL PRIMARY KEY,
    matricula       VARCHAR(20)  UNIQUE NOT NULL,
    nombre          VARCHAR(150) NOT NULL,
    correo          VARCHAR(150) UNIQUE NOT NULL,
    id_subprograma  INT NOT NULL REFERENCES subprograma(id_subprograma),
    id_asesor       INT NOT NULL REFERENCES asesor(id_asesor),
    id_coasesor     INT REFERENCES coasesor(id_coasesor),
    semestre_actual INT NOT NULL DEFAULT 1 CHECK (semestre_actual >= 1),
    semestres_max   INT NOT NULL DEFAULT 5 CHECK (semestres_max >= 1),
    fecha_ingreso   DATE NOT NULL DEFAULT CURRENT_DATE,
    CONSTRAINT ck_alumno_correo CHECK (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE alumno_egresado (
    id_egresado        SERIAL PRIMARY KEY,
    matricula          VARCHAR(20)  UNIQUE NOT NULL,
    nombre             VARCHAR(150) NOT NULL,
    correo             VARCHAR(150) NOT NULL,
    id_subprograma     INT REFERENCES subprograma(id_subprograma),
    id_asesor          INT REFERENCES asesor(id_asesor),
    id_coasesor        INT REFERENCES coasesor(id_coasesor),
    semestres_cursados INT NOT NULL,
    fecha_ingreso      DATE,
    fecha_egreso       DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE carta_terminacion (
    id_carta        SERIAL PRIMARY KEY,
    id_egresado     INT UNIQUE NOT NULL
                    REFERENCES alumno_egresado(id_egresado) ON DELETE CASCADE,
    ruta_archivo    TEXT NOT NULL,
    nombre_original VARCHAR(255),
    tipo_mime       VARCHAR(100) DEFAULT 'application/pdf',
    tamano_bytes    INT,
    subido_en       TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE staging_carga (
    matricula       VARCHAR(20),
    nombre_alumno   VARCHAR(150),
    correo_alumno   VARCHAR(150),
    subprograma     VARCHAR(150),
    nombre_asesor   VARCHAR(150),
    correo_asesor   VARCHAR(150),
    nombre_coasesor VARCHAR(150),
    correo_coasesor VARCHAR(150)
);
