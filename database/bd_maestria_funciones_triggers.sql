CREATE OR REPLACE FUNCTION fn_limite_asesor() RETURNS trigger AS $$
BEGIN
    PERFORM pg_advisory_xact_lock(NEW.id_asesor);

    IF (SELECT count(*) FROM alumno
        WHERE id_asesor = NEW.id_asesor
          AND id_alumno IS DISTINCT FROM NEW.id_alumno) >= 5 THEN
        RAISE EXCEPTION 'El asesor % ya tiene 5 alumnos asignados', NEW.id_asesor;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION fn_pasar_egresado() RETURNS trigger AS $$
BEGIN
    IF NEW.semestre_actual > NEW.semestres_max THEN
        INSERT INTO alumno_egresado
            (matricula, nombre, correo, id_subprograma, id_asesor, id_coasesor,
             semestres_cursados, fecha_ingreso)
        VALUES
            (NEW.matricula, NEW.nombre, NEW.correo, NEW.id_subprograma,
             NEW.id_asesor, NEW.id_coasesor,
             NEW.semestres_max, NEW.fecha_ingreso);

        DELETE FROM alumno WHERE id_alumno = NEW.id_alumno;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION fn_avanzar_semestre() RETURNS void AS $$
    UPDATE alumno SET semestre_actual = semestre_actual + 1;
$$ LANGUAGE sql;

CREATE OR REPLACE FUNCTION fn_extender_semestres(p_matricula VARCHAR, p_extra INT)
RETURNS void AS $$
BEGIN
    IF p_extra < 1 THEN
        RAISE EXCEPTION 'Los semestres a agregar deben ser al menos 1';
    END IF;

    UPDATE alumno SET semestres_max = semestres_max + p_extra
    WHERE matricula = p_matricula;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No existe un alumno activo con matrícula %', p_matricula;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION fn_procesar_carga() RETURNS trigger AS $$
DECLARE
    v_asesor INT;
    v_coas   INT;
    v_sub    INT;
BEGIN
    SELECT id_subprograma INTO v_sub
    FROM subprograma WHERE nombre = NEW.subprograma;

    IF v_sub IS NULL THEN
        RAISE EXCEPTION 'Subprograma "%" no existe (matrícula %)',
                        NEW.subprograma, NEW.matricula;
    END IF;

    INSERT INTO asesor(nombre, correo)
    VALUES (NEW.nombre_asesor, NEW.correo_asesor)
    ON CONFLICT (correo) DO UPDATE SET nombre = EXCLUDED.nombre
    RETURNING id_asesor INTO v_asesor;

    IF NEW.correo_coasesor IS NOT NULL THEN
        INSERT INTO coasesor(nombre, correo)
        VALUES (NEW.nombre_coasesor, NEW.correo_coasesor)
        ON CONFLICT (correo) DO UPDATE SET nombre = EXCLUDED.nombre
        RETURNING id_coasesor INTO v_coas;
    END IF;

    INSERT INTO alumno(matricula, nombre, correo, id_subprograma, id_asesor, id_coasesor)
    VALUES (NEW.matricula, NEW.nombre_alumno, NEW.correo_alumno,
            v_sub, v_asesor, v_coas)
    ON CONFLICT (matricula) DO NOTHING;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trg_limite_asesor
BEFORE INSERT OR UPDATE OF id_asesor ON alumno
FOR EACH ROW EXECUTE FUNCTION fn_limite_asesor();

CREATE TRIGGER trg_pasar_egresado
AFTER UPDATE OF semestre_actual ON alumno
FOR EACH ROW EXECUTE FUNCTION fn_pasar_egresado();

CREATE TRIGGER trg_procesar_carga
AFTER INSERT ON staging_carga
FOR EACH ROW EXECUTE FUNCTION fn_procesar_carga();
