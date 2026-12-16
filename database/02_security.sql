-- =====================================================
-- CONTROL VEHICULAR PRO CLOUD EDITION
-- ACA 1.0 - Ingenieria Web
-- Institucion: CUN
-- Estudiante: John Alejandro Vanegas
-- Archivo: 02_security.sql
-- Motor: PostgreSQL - Supabase
-- =====================================================

BEGIN;

-- 1. Crear usuario del Backend

CREATE ROLE aca_backend
WITH LOGIN
NOSUPERUSER
NOCREATEDB
NOCREATEROLE
NOINHERIT
NOREPLICATION;

-- 2. Permitir conexion a la base de datos

GRANT CONNECT ON DATABASE postgres
TO aca_backend;

-- 3. Permitir acceso al esquema academico

GRANT USAGE ON SCHEMA control_vehicular_aca
TO aca_backend;

-- 4. Permitir operaciones CRUD

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE
    control_vehicular_aca.vehiculos,
    control_vehicular_aca.mantenimientos
TO aca_backend;

-- 5. Permitir consulta de usuarios

GRANT SELECT
ON TABLE control_vehicular_aca.usuarios
TO aca_backend;

-- 6. Permitir uso de secuencias

GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA control_vehicular_aca
TO aca_backend;

COMMIT;

-- 7. Configuracion de credenciales
-- La contrasena debe asignarse manualmente
-- mediante pgAdmin 4.
-- Nunca almacenar contrasenas en este archivo.

-- FIN DEL SCRIPT