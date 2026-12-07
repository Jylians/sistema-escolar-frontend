# Sistema Escolar — Frontend

Frontend del proyecto final de **Desarrollo de Aplicaciones Web** (BUAP, FCC, Otoño 2026).
Aplicación en **Angular 20** con inicio de sesión, rutas protegidas por rol, CRUD de Administradores, Maestros y Alumnos, y una sección de gráficas con **ng2-charts**.

## Enlaces

| | |
|---|---|
| Aplicación en producción | https://sistema-escolar-frontend-jylian.vercel.app |
| API (backend) | https://sistema-escolar-backend-jylian.onrender.com |
| Repositorio del backend | https://github.com/Jylians/sistema_escolar_backend |

> El backend está en el plan gratuito de Render: si no se ha usado en un rato, la primera petición puede tardar cerca de un minuto.

## Credenciales de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@prueba.com | Prueba2026! |
| Maestro | maestro@prueba.com | Prueba2026! |
| Alumno | alumno@prueba.com | Prueba2026! |

## Funcionalidades

- Login contra la API, guards (`auth.guard.ts`, `public.guard.ts`) y cierre de sesión.
- Layouts separados (`auth-layout` y `dashboard-layout`) con navbar y sidebar según el rol.
- Registro, listado, edición y eliminación de Administradores, Maestros y Alumnos con validaciones.
- Gráficas (`/graficas`, solo administrador y maestro): usuarios por rol (pastel), maestros por área (dona), materias más impartidas (barras) y edades de alumnos (histograma). Los datos vienen de `GET /estadisticas/`.

## Ejecutar en local

Requisitos: Node 24.12.0 (o 22+) y Angular CLI 20.3.14.

```bash
npm install
ng serve
```

Abrir http://localhost:4200. En desarrollo la API se toma de `src/environments/environment.ts` (`http://127.0.0.1:8000`), así que el backend debe estar corriendo.

## Despliegue (Vercel)

- `vercel.json` define el build (`npm run build`), la carpeta de salida `dist/sistema-escolar-frontend/browser` y redirige todas las rutas a `index.csr.html` para que funcionen las rutas de Angular al recargar.
- El build de producción reemplaza `environment.ts` por `environment.prod.ts` (`fileReplacements` en `angular.json`), que apunta a la API en Render.
- Todas las rutas se renderizan en el navegador (`app.routes.server.ts` con `RenderMode.Client`) porque dependen de la sesión.

## Declaración de uso de inteligencia artificial

- **Claude (Anthropic)**: se usó como apoyo para adaptar la sección de gráficas vista en clase a este proyecto, preparar la configuración de producción (Vercel, `environment.prod.ts`, `vercel.json`) y redactar este README. Todo el código fue revisado y probado por el autor.
