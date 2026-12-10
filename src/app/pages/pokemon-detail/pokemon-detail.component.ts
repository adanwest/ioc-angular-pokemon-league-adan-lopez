import { Component, DestroyRef, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap, tap } from 'rxjs';
import { Pokemon } from '../../models/pokemon.model';
import { PokemonService } from '../../services/pokemon.service';

export type DetallTab = 'resum' | 'mercat' | 'historial';

@Component({
  selector: 'app-pokemon-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pokemon-detail.component.html',
  styleUrl: './pokemon-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush

})
export class PokemonDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pokemonService = inject(PokemonService);
  private readonly destroyRef = inject(DestroyRef);

  readonly pokemon = signal<Pokemon | null>(null);
  readonly loading = signal<boolean>(true);
  readonly notFound = signal<boolean>(false);
  readonly tabActiva = signal<DetallTab>('resum');

  ngOnInit(): void {
    // 1. Escoltem els canvis del paràmetre :id de la ruta amb switchMap
    this.route.paramMap
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.notFound.set(false);
        }),
        switchMap((params) => {
          const id = params.get('id') ?? '';
          return this.pokemonService.obtenirPokemonPerId(id);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((trobat) => {
        this.loading.set(false);
        if (trobat) {
          this.pokemon.set(trobat);
        } else {
          this.pokemon.set(null);
          this.notFound.set(true);
        }
      });

    // 2. Escoltem la pestanya activa des dels queryParams (?tab=resum|mercat|historial)
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((qParams) => {
        const tab = qParams.get('tab');
        if (tab === 'mercat' || tab === 'historial' || tab === 'resum') {
          this.tabActiva.set(tab);
        } else {
          this.tabActiva.set('resum');
        }
      });
  }

  canviarTab(novaTab: DetallTab): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: novaTab === 'resum' ? null : novaTab },
      queryParamsHandling: 'merge'
    });
  }

  navegarAPokemon(nouId: number): void {
    if (nouId < 1) return;
    this.router.navigate(['/pokemons', nouId]);
  }

  tornarAlCataleg(): void {
    this.router.navigate(['/pokemons']);
  }
}