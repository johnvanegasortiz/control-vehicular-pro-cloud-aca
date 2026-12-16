-- =====================================================
-- CONTROL VEHICULAR PRO CLOUD EDITION
-- ACA 1.0 - Ingenieria Web
-- Institucion: CUN
-- Estudiante: John Alejandro Vanegas
-- Archivo: 01_schema.sql
-- Motor: PostgreSQL - Supabase
-- =====================================================

BEGIN;

-- 1. Crear esquema independiente

CREATE SCHEMA IF NOT EXISTS control_vehicular_aca;

-- 2. Crear tabla usuarios

CREATE TABLE control_vehicular_aca.usuarios (
    id_usuario INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Crear tabla vehiculos

CREATE TABLE control_vehicular_aca.vehiculos (
    id_vehiculo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    placa VARCHAR(10) NOT NULL UNIQUE,
    marca VARCHAR(50) NOT NULL,
    linea VARCHAR(50) NOT NULL,
    modelo INTEGER NOT NULL CHECK (modelo >= 1900),
    color VARCHAR(30) NOT NULL,
    kilometraje INTEGER NOT NULL DEFAULT 0
        CHECK (kilometraje >= 0),
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo'
        CHECK (estado IN ('Activo', 'Inactivo')),
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Crear tabla mantenimientos

CREATE TABLE control_vehicular_aca.mantenimientos (
    id_mantenimiento INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_vehiculo INTEGER NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    descripcion TEXT NOT NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    kilometraje INTEGER NOT NULL
        CHECK (kilometraje >= 0),
    costo NUMERIC(14,2) NOT NULL
        CHECK (costo >= 0),
    estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente'
        CHECK (estado IN (
            'Pendiente',
            'Completado',
            'Cancelado'
        )),
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_mantenimiento_vehiculo
        FOREIGN KEY (id_vehiculo)
        REFERENCES control_vehicular_aca.vehiculos(id_vehiculo)
        ON DELETE RESTRICT
);

-- 5. Crear indices

CREATE INDEX idx_vehiculos_estado
ON control_vehicular_aca.vehiculos(estado);

CREATE INDEX idx_mantenimientos_vehiculo
ON control_vehicular_aca.mantenimientos(id_vehiculo);

CREATE INDEX idx_mantenimientos_fecha
ON control_vehicular_aca.mantenimientos(fecha);

CREATE INDEX idx_mantenimientos_estado
ON control_vehicular_aca.mantenimientos(estado);

-- 6. Restringir acceso publico al esquema

REVOKE ALL ON SCHEMA control_vehicular_aca
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON ALL TABLES IN SCHEMA control_vehicular_aca
FROM PUBLIC, anon, authenticated;

COMMIT;

-- FIN DEL SCRIPT