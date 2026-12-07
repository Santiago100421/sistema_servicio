CREATE INDEX idx_subprograma_programa ON subprograma(id_programa);
CREATE INDEX idx_alumno_asesor        ON alumno(id_asesor);
CREATE INDEX idx_alumno_coasesor      ON alumno(id_coasesor);
CREATE INDEX idx_alumno_subprograma   ON alumno(id_subprograma);
CREATE INDEX idx_egresado_asesor      ON alumno_egresado(id_asesor);
CREATE INDEX idx_egresado_coasesor    ON alumno_egresado(id_coasesor);
CREATE INDEX idx_egresado_subprograma ON alumno_egresado(id_subprograma);
