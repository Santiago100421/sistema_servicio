ALTER TABLE solicitud ADD COLUMN IF NOT EXISTS id_egresado INT REFERENCES alumno_egresado(id_egresado);

ALTER TABLE solicitud DROP CONSTRAINT IF EXISTS solicitud_id_alumno_fkey;
ALTER TABLE solicitud
    ADD CONSTRAINT solicitud_id_alumno_fkey
    FOREIGN KEY (id_alumno) REFERENCES alumno(id_alumno) ON DELETE SET NULL;
