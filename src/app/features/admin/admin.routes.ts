import type { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'nova',
    loadComponent: () =>
      import('./admin-page/admin-page.component')
        .then((component) => component.AdminPageComponent),
    title: 'Gestió | Gestor de Reformes',
    data: { breadcrumb: 'Gestió' },
  },
];