import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { provideNgxMask } from 'ngx-mask';

import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';
import { getSpanishPaginatorIntl } from './shared/spanish-paginator-intl';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    // Peticiones HTTP con interceptor que adjunta el token de sesión
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    // Masking para inputs de formularios
    provideNgxMask(),
    // Adaptador nativo para mat-datepicker
    provideNativeDateAdapter(),
    // Paginador de tablas en español
    { provide: MatPaginatorIntl, useValue: getSpanishPaginatorIntl() },
  ]
};
