import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { ActivatedRouteSnapshot, provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './services/auth.interceptor';

const leaf = (route: ActivatedRouteSnapshot): ActivatedRouteSnapshot => {
  while (route.firstChild) route = route.firstChild;
  return route;
};
const isAuthRoute = (route: ActivatedRouteSnapshot): boolean => !!leaf(route).data['mode'];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions({
      skipInitialTransition: true,
      // Login <-> register has its own panel-swap animation, so skip the page fade there.
      onViewTransitionCreated: ({ transition, from, to }) => {
        if (isAuthRoute(from) && isAuthRoute(to)) transition.skipTransition();
      },
    })),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
