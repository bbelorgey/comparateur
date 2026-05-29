import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'composition', pathMatch: 'full' },
  {
    path: 'composition',
    loadComponent: () =>
      import('./features/composition/composition.component').then(
        (m) => m.CompositionComponent
      ),
  },
  {
    path: 'profil',
    loadComponent: () =>
      import('./features/profil/profil.component').then((m) => m.ProfilComponent),
  },
  {
    path: 'besoins',
    loadComponent: () =>
      import('./features/besoins/besoins.component').then((m) => m.BesoinsComponent),
  },
  {
    path: 'offres',
    loadComponent: () =>
      import('./features/offres/offres.component').then((m) => m.OffresComponent),
  },
  { path: '**', redirectTo: 'composition' },
];
