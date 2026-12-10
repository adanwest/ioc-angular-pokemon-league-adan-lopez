import { ApplicationConfig } from '@angular/core';
import { PreloadAllModules, provideRouter, withPreloading } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { apiInterceptor } from './interceptors/api.interceptor';


export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(withInterceptors([apiInterceptor]))
  ]
};

export const API_CONFIG = {
  baseUrl: 'http://localhost:3000',
  endpoints: {
    pokemons: 'http://localhost:3000/pokemons'
  }
};
