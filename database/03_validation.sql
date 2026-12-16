-- =====================================================
-- CONTROL VEHICULAR PRO CLOUD EDITION
-- ACA 1.0 - Ingenieria Web
-- Institucion: CUN
-- Estudiante: John Alejandro Vanegas
-- Archivo: 03_validation.sql
-- Motor: PostgreSQL - Supabase
-- =====================================================

-- 1. Validar existencia de tablas

SELECT
    table_schema AS esquema,
    table_name AS tabla,
    table_type AS tipo
FROM information_schema.tables
WHERE table_schema = 'control_vehicular_aca'
ORDER BY table_name;

-- 2. Validar claves y restricciones

SELECT
    table_name AS tabla,
    constraint_type AS tipo,
    COUNT(*) AS cantidad
FROM information_schema.table_constraints
WHERE table_schema = 'control_vehicular_aca'
AND constraint_type IN (
    'PRIMARY KEY',
    'FOREIGN KEY',
    'UNIQUE'
)
GROUP BY table_name, constraint_type
ORDER BY table_name, constraint_type;

-- 3. Validar restricciones CHECK e indices

SELECT
    'Restricciones CHECK' AS componente,
    COUNT(*) AS cantidad
FROM pg_constraint c
JOIN pg_namespace n
    ON n.oid = c.connamespace
WHERE n.nspname = 'control_vehicular_aca'
AND c.contype = 'c'

UNION ALL

SELECT
    'Indices adicionales',
    COUNT(*)
FROM pg_indexes
WHERE schemaname = 'control_vehicular_aca'
AND indexname LIKE 'idx_%';

-- 4. Validar permisos del Backend

SELECT
    'Conexion a base de datos' AS permiso,
    has_database_privilege(
        'aca_backend', 'postgres', 'CONNECT'
    ) AS autorizado

UNION ALL

SELECT
    'Acceso al esquema',
    has_schema_privilege(
        'aca_backend', 'control_vehicular_aca', 'USAGE'
    )

UNION ALL

SELECT
    'Consultar usuarios',
    has_table_privilege(
        'aca_backend',
        'control_vehicular_aca.usuarios', 'SELECT'
    )

UNION ALL

SELECT
    'Insertar vehiculos',
    has_table_privilege(
        'aca_backend',
        'control_vehicular_aca.vehiculos', 'INSERT'
    )

UNION ALL

SELECT
    'Insertar mantenimientos',
    has_table_privilege(
        'aca_backend',
        'control_vehicular_aca.mantenimientos', 'INSERT'
    )

UNION ALL

SELECT
    'Eliminar usuarios',
    has_table_privilege(
        'aca_backend',
        'control_vehicular_aca.usuarios', 'DELETE'
    )

UNION ALL

SELECT
    'Crear objetos en esquema',
    has_schema_privilege(
        'aca_backend', 'control_vehicular_aca', 'CREATE'
    )

UNION ALL

SELECT 'Superusuario', rolsuper
FROM pg_roles
WHERE rolname = 'aca_backend'

UNION ALL

SELECT 'Crear bases de datos', rolcreatedb
FROM pg_roles
WHERE rolname = 'aca_backend'

UNION ALL

SELECT 'Crear roles', rolcreaterole
FROM pg_roles
WHERE rolname = 'aca_backend';

-- 5. Validar conexion y lectura del Backend
-- Ejecutar desde la conexion aca_backend

SELECT
    current_user AS usuario_conectado,
    current_database() AS base_datos,
    (SELECT COUNT(*)
     FROM control_vehicular_aca.usuarios) AS usuarios,
    (SELECT COUNT(*)
     FROM control_vehicular_aca.vehiculos) AS vehiculos,
    (SELECT COUNT(*)
     FROM control_vehicular_aca.mantenimientos) AS mantenimientos;

-- 6. Prueba temporal de escritura
-- Ejecutar desde la conexion aca_backend

BEGIN;

INSERT INTO control_vehicular_aca.vehiculos
    (placa, marca, linea, modelo, color, kilometraje)
VALUES
    ('TST001', 'Renault', 'Logan', 2020, 'Blanco', 50000);

INSERT INTO control_vehicular_aca.mantenimientos
    (id_vehiculo, tipo, descripcion, kilometraje, costo, estado)
SELECT
    id_vehiculo,
    'Preventivo',
    'Cambio de aceite de prueba',
    50000,
    150000,
    'Completado'
FROM control_vehicular_aca.vehiculos
WHERE placa = 'TST001';

SELECT
    v.placa,
    v.marca,
    v.linea,
    m.tipo,
    m.costo,
    m.estado
FROM control_vehicular_aca.vehiculos v
INNER JOIN control_vehicular_aca.mantenimientos m
    ON v.id_vehiculo = m.id_vehiculo
WHERE v.placa = 'TST001';

ROLLBACK;

-- 7. Validacion final de registros

SELECT
    current_user AS usuario_conectado,
    'usuarios' AS tabla,
    COUNT(*) AS registros
FROM control_vehicular_aca.usuarios

UNION ALL

SELECT
    current_user,
    'vehiculos',
    COUNT(*)
FROM control_vehicular_aca.vehiculos

UNION ALL

SELECT
    current_user,
    'mantenimientos',
    COUNT(*)
FROM control_vehicular_aca.mantenimientos;

-- FIN DEL SCRIPT