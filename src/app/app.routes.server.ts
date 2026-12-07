import { RenderMode, ServerRoute } from '@angular/ssr';

// Todas las rutas se renderizan en el navegador: dependen de la sesión (cookies)
// y la ruta de edición lleva parámetros (:rol/:id), que no se pueden prerenderizar
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
