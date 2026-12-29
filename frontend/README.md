# Frontend — Control Vehicular Pro Cloud ACA v1.0

Interfaz web administrativa desarrollada con React, Vite, TypeScript, Bootstrap 5, Bootstrap Icons, React Router y Chart.js.

## Configuración local

1. Copiar `.env.example` a `.env` (ya incluido localmente sin secretos):
   ```env
   VITE_API_URL=http://127.0.0.1:3000/api
   ```
2. Instalar dependencias:
   ```powershell
   npm.cmd install
   ```
3. Iniciar servidor de desarrollo en `http://localhost:5173`:
   ```powershell
   npm.cmd run dev
   ```
4. Verificar tipos y compilar para producción (`dist/`):
   ```powershell
   npm.cmd run typecheck
   npm.cmd run build
   ```

## Almacenamiento de sesión JWT

- El token JWT se mantiene principalmente en memoria (`src/api/http.ts` / `src/context/AuthContext.tsx`) y se respalda en `sessionStorage` para preservar la sesión al recargar la pestaña.
- **Riesgo frente a XSS:** `sessionStorage` es legible por scripts en el mismo origen. Para mitigar este riesgo no se utiliza `dangerouslySetInnerHTML`, no se almacenan contraseñas, no se imprimen tokens y el JWT tiene expiración corta (1 hora).

## Despliegue estático (SPA)

- Variable requerida en producción: `VITE_API_URL` apuntando a la URL HTTPS de la API desplegada (por ejemplo, `https://<api-host>/api`). No almacenar credenciales de base de datos ni secretos JWT en variables `VITE_`.
- **Vercel:** el archivo `vercel.json` ya incluye la regla rewrite `/(.*) -> /index.html` para React Router.
- **Firebase Hosting:** publicar el directorio `dist` configurando:
  ```json
  {
    "hosting": {
      "public": "frontend/dist",
      "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
      "rewrites": [{ "source": "**", "destination": "/index.html" }]
    }
  }
  ```
