import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tasques',
    pathMatch: 'full',
  },
  {
    path: 'tasques',
    loadComponent: () =>
      import('./pages/tasques-page/tasques-page.component')
        .then((component) => component.TasquesPageComponent),
    title: 'Tasques | Gestor de Reformes',
    data: { breadcrumb: 'Tasques' },
  },
  {
    path: 'tasques/:id',
    loadComponent: () =>
      import('./pages/detall-page/detall-page.component')
        .then((component) => component.DetallPageComponent),
    title: 'Detall | Gestor de Reformes',
    data: { breadcrumb: 'Detall de la tasca' },
  },
  {
    path: 'estadistiques',
    loadComponent: () =>
      import('./pages/estadistiques-page/estadistiques-page.component')
        .then((component) => component.EstadistiquesPageComponent),
    title: 'Estadístiques | Gestor de Reformes',
    data: { breadcrumb: 'Estadístiques' },
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login-page/login-page.component')
        .then((component) => component.LoginPageComponent),
    title: 'Accés | Gestor de Reformes',
    data: { breadcrumb: 'Accés' },
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/admin/admin.routes')
        .then((module) => module.ADMIN_ROUTES),
  },
  {
    path: '**',
    redirectTo: 'tasques',
  },
];