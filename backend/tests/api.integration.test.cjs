'use strict';

// Variables de entorno ficticias exclusivas para pruebas (antes de importar modulos)
process.env.NODE_ENV = 'test';
process.env.PORT = '3000';
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '5432';
process.env.DB_NAME = 'test_db_mock';
process.env.DB_USER = 'test_user_mock';
process.env.DB_PASSWORD = 'test_password_mock_only';
process.env.DB_SSL = 'false';
process.env.DB_SCHEMA = 'control_vehicular_aca';
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.JWT_SECRET = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

// Evitar lectura de backend/.env durante las pruebas automatizadas
jest.mock('dotenv', () => ({
  config: jest.fn(() => ({ parsed: {} }))
}));

// Aislamiento total de PostgreSQL: mocks definidos antes de cargar la app
const mockTestConnection = jest.fn();
const mockPoolQuery = jest.fn();
const mockPoolConnect = jest.fn();
const mockPoolEnd = jest.fn().mockResolvedValue(undefined);

jest.mock('pg', () => ({
  Pool: jest.fn(() => ({
    query: mockPoolQuery,
    connect: mockPoolConnect,
    on: jest.fn(),
    end: mockPoolEnd
  }))
}));

jest.mock('../dist/config/database', () => ({
  testConnection: mockTestConnection,
  pool: {
    query: mockPoolQuery,
    connect: mockPoolConnect,
    on: jest.fn(),
    end: mockPoolEnd
  }
}));

const request = require('supertest');
const { app } = require('../dist/app');
const { generateToken } = require('../dist/services/token.service');

const TEST_USER_ID = 1;

describe('QA API Integration — Control Vehicular Pro Cloud ACA', () => {
  let validTestToken;

  beforeAll(() => {
    validTestToken = generateToken(TEST_USER_ID);
  });

  afterAll(async () => {
    await mockPoolEnd();
  });

  // QA-01: GET /api/health con conexion simulada exitosa -> HTTP 200
  test('QA-01: GET /api/health con conexion simulada exitosa devuelve 200', async () => {
    mockTestConnection.mockResolvedValueOnce(true);

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        sistema: 'Control Vehicular Pro Cloud ACA',
        estado: 'OK',
        servidor: 'Operativo',
        baseDatos: 'Conectada'
      })
    );
    expect(typeof response.body.fecha).toBe('string');
    expect(mockTestConnection).toHaveBeenCalledTimes(1);
    expect(mockPoolQuery).not.toHaveBeenCalled();
  });

  // QA-02: POST /api/auth/login con credenciales invalidas -> HTTP 401
  test('QA-02: POST /api/auth/login con credenciales invalidas devuelve 401', async () => {
    mockPoolQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        correo: 'Usuario.Prueba@Ejemplo.COM',
        password: 'PasswordInvalida123'
      });

    expect(response.status).toBe(401);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({
      success: false,
      message: 'Credenciales invalidas'
    });
    expect(mockPoolQuery).toHaveBeenCalledTimes(1);
    expect(mockPoolQuery).toHaveBeenCalledWith(
      expect.stringContaining('WHERE correo = $1'),
      ['usuario.prueba@ejemplo.com']
    );
  });

  // QA-03: GET /api/vehiculos sin token JWT -> HTTP 401
  test('QA-03: GET /api/vehiculos sin token JWT devuelve 401', async () => {
    const response = await request(app).get('/api/vehiculos');

    expect(response.status).toBe(401);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({
      success: false,
      message: 'Token de autenticacion requerido'
    });
    expect(mockPoolQuery).not.toHaveBeenCalled();
  });

  // QA-04: POST /api/vehiculos con JWT valido y kilometraje negativo -> HTTP 400
  test('QA-04: POST /api/vehiculos con JWT valido y kilometraje negativo devuelve 400', async () => {
    const response = await request(app)
      .post('/api/vehiculos')
      .set('Authorization', `Bearer ${validTestToken}`)
      .send({
        placa: 'QAT123',
        marca: 'Renault',
        linea: 'Logan',
        modelo: 2023,
        color: 'Blanco',
        kilometraje: -100,
        estado: 'Activo'
      });

    expect(response.status).toBe(400);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('kilometraje');
    expect(mockPoolQuery).not.toHaveBeenCalled();
  });

  // QA-05: GET /api/vehiculos/:id con recurso inexistente simulado -> HTTP 404
  test('QA-05: GET /api/vehiculos/:id con recurso inexistente simulado devuelve 404', async () => {
    mockPoolQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });

    const response = await request(app)
      .get('/api/vehiculos/999')
      .set('Authorization', `Bearer ${validTestToken}`);

    expect(response.status).toBe(404);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({
      success: false,
      message: 'Vehiculo no encontrado'
    });
    expect(mockPoolQuery).toHaveBeenCalledTimes(1);
    expect(mockPoolQuery).toHaveBeenCalledWith(
      expect.stringContaining('WHERE id_vehiculo = $1'),
      [999]
    );
  });

  // QA-06: GET /api/vehiculos con JWT valido de prueba -> HTTP 200
  test('QA-06: GET /api/vehiculos con JWT valido de prueba devuelve 200', async () => {
    const mockVehicles = [
      {
        id_vehiculo: 1,
        placa: 'ABC123',
        marca: 'Mazda',
        linea: '3',
        modelo: 2022,
        color: 'Gris',
        kilometraje: 24000,
        estado: 'Activo',
        fecha_creacion: '2026-12-01T12:00:00.000Z'
      },
      {
        id_vehiculo: 2,
        placa: 'XYZ789',
        marca: 'Renault',
        linea: 'Duster',
        modelo: 2021,
        color: 'Blanco',
        kilometraje: 48500,
        estado: 'Inactivo',
        fecha_creacion: '2026-12-05T15:30:00.000Z'
      }
    ];

    mockPoolQuery.mockResolvedValueOnce({
      rows: mockVehicles,
      rowCount: mockVehicles.length
    });

    const response = await request(app)
      .get('/api/vehiculos')
      .set('Authorization', `Bearer ${validTestToken}`);

    expect(response.status).toBe(200);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({
      success: true,
      message: 'Vehiculos consultados correctamente',
      data: mockVehicles
    });
    expect(response.body.data).toHaveLength(2);
    expect(mockPoolQuery).toHaveBeenCalledTimes(1);
    expect(mockPoolQuery).toHaveBeenCalledWith(
      expect.stringContaining('FROM control_vehicular_aca.vehiculos')
    );
  });
});
