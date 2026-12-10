import { Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../guards/unsaved-changes.guard';
import { Gestio } from './gestio.component';

export const GESTIO_ROUTES: Routes = [
  {
    path: '',
    component: Gestio,
    canDeactivate: [unsavedChangesGuard]
  },
  {
    path: 'detall-destacat',
    loadComponent: () =>
      import('../pokemon-detail/pokemon-detail.component').then(
        (m) => m.PokemonDetail
      ),
    title: 'Vista Prèvia Fitxa | Gestió'
  }
];