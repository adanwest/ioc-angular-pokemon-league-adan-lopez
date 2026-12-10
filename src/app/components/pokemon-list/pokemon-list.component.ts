import { Component, DestroyRef, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, filter, map, merge, take } from 'rxjs';
import { Pokemon } from '../../models/pokemon.model';
import { CriterisCerca, PokemonService } from '../../services/pokemon.service';
import { PokemonCardComponent } from '../pokemon-card/pokemon-card.component';
import {
  termeCercaSyncValidator,
  termeExistentAsyncValidator
} from '../../validators/pokemon-search.validators';
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PokemonCardComponent, ScrollingModule],
  templateUrl: './pokemon-list.component.html',
  styleUrl: './pokemon-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush

})
export class PokemonListComponent implements OnInit {
  private readonly pokemonService = inject(PokemonService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  // Clau utilitzada per persistir l'historial a localStorage
  readonly STORAGE_KEY = 'pokemon_league_historial_cerques_v1';

  // Observables exposats pel servei
  readonly pokemons$ = this.pokemonService.pokemons$;
  readonly loading$ = this.pokemonService.loading$;
  readonly error$ = this.pokemonService.error$;

  readonly categories: string[] = [
    'Totes',
    'Planta',
    'Foc',
    'Aigua',
    'Elèctric',
    'Psíquic',
    'Fantasma',
    'Normal',
    'Gel',
    'Drac',
    'Sinistre',
    'Acer',
    'Roca',
    'Volador'
  ];

  readonly cercaForm = new FormGroup({
    terme: new FormControl<string>('', {
      nonNullable: true,
      validators: [termeCercaSyncValidator()],
      asyncValidators: [termeExistentAsyncValidator(this.pokemonService)]
    }),
    categoria: new FormControl<string>('Totes', {
      nonNullable: true
    })
  });

  historialCerques: CriterisCerca[] = [];
  pokemonSeleccionat: Pokemon | null = null;
  private ultimaCercaExecutada = '';

  ngOnInit(): void {
    this.carregarHistorial();

    // 1. Escoltem els queryParams de la URL (càrrega inicial, F5 o botó Enrere)
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const termeUrl = (params.get('cerca') ?? '').trim();
        const categoriaUrl = params.get('categoria') ?? 'Totes';
        const categoriaValida = this.categories.includes(categoriaUrl) ? categoriaUrl : 'Totes';

        const serialitzat = JSON.stringify({ terme: termeUrl, categoria: categoriaValida });

        this.cercaForm.setValue(
          { terme: termeUrl, categoria: categoriaValida },
          { emitEvent: false }
        );

        if (serialitzat !== this.ultimaCercaExecutada) {
          this.ultimaCercaExecutada = serialitzat;
          this.pokemonService.cercar(termeUrl, categoriaValida);
        }
      });

    // 2. Escoltem els canvis de l'usuari quan el formulari acaba de validar-se
    merge(
      this.cercaForm.statusChanges.pipe(debounceTime(250)),
      this.cercaForm.controls.categoria.valueChanges
    )
      .pipe(
        filter(() => this.cercaForm.valid),
        map(() => {
          const { terme, categoria } = this.cercaForm.getRawValue();
          return JSON.stringify({ terme: terme.trim(), categoria });
        }),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((criterisSerialitzats) => {
        if (criterisSerialitzats !== this.ultimaCercaExecutada) {
          this.aplicarCercaIUrl();
        }
      });
  }

  get termeControl(): FormControl<string> {
    return this.cercaForm.controls.terme;
  }

  get mostrarErrorTerme(): boolean {
    return this.termeControl.invalid && (this.termeControl.dirty || this.termeControl.touched);
  }

  executarCerca(): void {
    if (this.cercaForm.invalid) {
      return;
    }

    // Si encara està passant el validador asíncron, esperem que resolgui i executem
    if (this.cercaForm.pending) {
      this.cercaForm.statusChanges
        .pipe(
          filter((status) => status !== 'PENDING'),
          take(1),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe((status) => {
          if (status === 'VALID') {
            this.aplicarCercaIUrl();
          }
        });
      return;
    }

    this.aplicarCercaIUrl();
  }

  private aplicarCercaIUrl(): void {
    const { terme, categoria } = this.cercaForm.getRawValue();
    const termeNet = terme.trim();

    this.ultimaCercaExecutada = JSON.stringify({ terme: termeNet, categoria });
    this.pokemonService.cercar(termeNet, categoria);
    this.actualitzarQueryParams(termeNet, categoria);

    // Desem a l'historial només si hi ha algun filtre actiu
    if (termeNet !== '' || categoria !== 'Totes') {
      this.afegirAHistorial({ terme: termeNet, categoria });
    }
  }

  aplicarDesdeHistorial(item: CriterisCerca): void {
    this.cercaForm.setValue({
      terme: item.terme,
      categoria: item.categoria
    });
    this.executarCerca();
  }

  netejarFiltres(): void {
    this.cercaForm.reset({
      terme: '',
      categoria: 'Totes'
    });
    this.aplicarCercaIUrl();
    this.pokemonSeleccionat = null;
  }

  netejarHistorial(): void {
    this.historialCerques = [];
    this.pokemonSeleccionat = null;
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Error en esborrar l\'historial de localStorage:', error);
    }
  }

  private actualitzarQueryParams(terme: string, categoria: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        cerca: terme !== '' ? terme : null,
        categoria: categoria !== 'Totes' ? categoria : null
      },
      queryParamsHandling: 'merge'
    });
  }

  private afegirAHistorial(novaCerca: CriterisCerca): void {
    const ultim = this.historialCerques[0];

    // Evitem duplicats consecutius comparant amb l'últim element desat
    if (
      ultim &&
      ultim.terme.toLowerCase() === novaCerca.terme.toLowerCase() &&
      ultim.categoria === novaCerca.categoria
    ) {
      return;
    }

    this.historialCerques = [novaCerca, ...this.historialCerques].slice(0, 8);
    this.desarHistorial();
  }

  private carregarHistorial(): void {
    try {
      const dadesGuardades = localStorage.getItem(this.STORAGE_KEY);
      if (dadesGuardades) {
        const parsed = JSON.parse(dadesGuardades);
        if (Array.isArray(parsed)) {
          this.historialCerques = parsed;
        }
      }
    } catch (error) {
      console.error('Error en llegir l\'historial des de localStorage:', error);
      this.historialCerques = [];
    }
  }

  private desarHistorial(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.historialCerques));
    } catch (error) {
      console.error('Error en desar l\'historial a localStorage:', error);
    }
  }

  seleccionarPokemon(pokemon: Pokemon): void {
    this.pokemonSeleccionat = pokemon;
    this.router.navigate(['/pokemons', pokemon.id]);
  }

  reintentarConsulta(): void {
    this.pokemonService.reintentar();
  }

  trackByPokemonId(_index: number, pokemon: Pokemon): string | number {
    return pokemon.id;
  }
}