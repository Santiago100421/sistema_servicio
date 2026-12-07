BEGIN;

CREATE TABLE alumno_baja (
  id_baja        SERIAL PRIMARY KEY,
  matricula      VARCHAR(20) NOT NULL,
  nombre         VARCHAR(150) NOT NULL,
  correo         VARCHAR(150),
  id_subprograma INT REFERENCES subprograma(id_subprograma),
  id_asesor      INT REFERENCES asesor(id_asesor),
  id_coasesor    INT REFERENCES coasesor(id_coasesor),
  fecha_ingreso  DATE,
  fecha_baja     DATE NOT NULL DEFAULT CURRENT_DATE,
  motivo         TEXT
);

ALTER TABLE solicitud
  ADD COLUMN IF NOT EXISTS tipo_salida VARCHAR(10)
      CHECK (tipo_salida IN ('BAJA','EGRESO')),
  ADD COLUMN IF NOT EXISTS id_baja INT REFERENCES alumno_baja(id_baja);

ALTER TABLE alumno
  DROP COLUMN IF EXISTS activo,
  DROP COLUMN IF EXISTS fecha_baja;

CREATE INDEX IF NOT EXISTS idx_solicitud_estatus ON solicitud(estatus);
CREATE INDEX IF NOT EXISTS idx_solicitud_asesor  ON solicitud(id_asesor);
CREATE INDEX IF NOT EXISTS idx_baja_asesor       ON alumno_baja(id_asesor);

COMMIT;