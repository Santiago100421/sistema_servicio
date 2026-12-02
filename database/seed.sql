CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO programa (nombre) VALUES
 ('Maestría en Ciencias de la Computación'),
 ('Doctorado en Ciencias de la Computación');

INSERT INTO subprograma (id_programa, nombre) VALUES
 (1, 'Inteligencia Artificial'),
 (1, 'Redes y Seguridad'),
 (2, 'Ciencia de Datos');

INSERT INTO asesor (nombre, correo, id_programa) VALUES
 ('Juan Pérez García', 'juan.perez@ipn.mx', 1),
 ('María López Torres', 'maria.lopez@ipn.mx', 1),
 ('Carlos Ruiz Mendoza', 'carlos.ruiz@ipn.mx', 2);

INSERT INTO alumno (matricula, nombre, correo, id_subprograma, id_asesor) VALUES
 ('2021630123', 'Ana Torres Ruiz', 'ana.torres@alumno.ipn.mx', 1, 1),
 ('2021630145', 'Luis Herrera Díaz', 'luis.herrera@alumno.ipn.mx', 2, 1),
 ('2022630201', 'Sofía Ramírez', 'sofia.ramirez@alumno.ipn.mx', 1, 2),
 ('2023630301', 'Pedro Morales', 'pedro.morales@alumno.ipn.mx', 3, 3);

-- Administrador inicial: admin@ipn.mx / 123456
INSERT INTO administrador (correo, password_hash) VALUES
 ('admin@ipn.mx', crypt('123456', gen_salt('bf')));
