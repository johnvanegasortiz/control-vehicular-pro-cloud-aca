# Pruebas API REST - Control Vehicular Pro Cloud ACA

## Configuracion

1. Importar el archivo JSON en Postman Desktop.
2. Configurar el correo del usuario de prueba autorizado.
3. Crear el secreto aca-password en Postman Local Vault.
4. Autorizar el dominio del backend en el secreto.
5. En la peticion 02 Login, reemplazar {{password}}
   por {{vault:aca-password}}.
6. Ejecutar la coleccion localmente, en orden,
   con una sola iteracion.
7. Desactivar Keep variable values y Persist responses.

## Resultados registrados - 29/12/2026

- Peticiones ejecutadas: 11.
- Aserciones aprobadas: 22 de 22.
- Aserciones fallidas: 0.
- Tasa de aprobacion: 100%.
- Vehiculo temporal eliminado correctamente.

## Seguridad

No publicar contrasenas, tokens JWT ni claves privadas.
La coleccion se distribuye sin credenciales activas.
