import { Routes } from '@angular/router';
import { PokemonListComponent } from './components/pokemon-list/pokemon-list.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'pokemons',
    pathMatch: 'full'
  },
  {
    path: 'pokemons',
    component: PokemonListComponent,
    title: 'Catàleg | Pokémon League'
  },
  {
    path: 'pokemons/:id',
    loadComponent: () =>
      import('./pages/pokemon-detail/pokemon-detail.component').then(
        (m) => m.PokemonDetail
      ),
    title: 'Detall de Pokémon | Pokémon League'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.Login),
    title: 'Accés Entrenador | Pokémon League'
  },
  {
    path: 'gestio',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/gestio/gestio.routes').then((m) => m.GESTIO_ROUTES),
    title: 'Gestió de Fitxatges | Pokémon League'
  },
  {
    path: '**',
    redirectTo: 'pokemons'
  }
];