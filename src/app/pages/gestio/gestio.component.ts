import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PotSortirDeRuta } from '../../guards/unsaved-changes.guard';
import { AuthService } from '../../services/auth.services';
import { PokemonService } from '../../services/pokemon.service';

@Component({
  selector: 'app-gestio',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './gestio.component.html',
  styleUrl: './gestio.component.scss'
})
export class Gestio implements PotSortirDeRuta {
  readonly authService = inject(AuthService);
  private readonly pokemonService = inject(PokemonService);
  private readonly router = inject(Router);

  readonly categories: string[] = [
    'Planta', 'Foc', 'Aigua', 'Elèctric', 'Psíquic', 'Fantasma',
    'Normal', 'Gel', 'Drac', 'Sinistre', 'Acer', 'Roca', 'Volador'
  ];

  readonly guardant = signal<boolean>(false);
  readonly missatgeExit = signal<string | null>(null);
  readonly errorGuardat = signal<string | null>(null);
  private desatCorrectament = false;

  readonly fitxatgeForm = new FormGroup({
    nom: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    categoria: new FormControl<string>('Drac', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    regio: new FormControl<string>('Kanto', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    preuMercat: new FormControl<number>(50000, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1000)]
    }),
    descripcio: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10)]
    }),
    esLlegendari: new FormControl<boolean>(false, {
      nonNullable: true
    })
  });

  // Mètode consultat pel CanDeactivateGuard quan l'usuari vol abandonar la ruta
  teCanvisPendents(): boolean {
    return this.fitxatgeForm.dirty && !this.desatCorrectament;
  }

  registrarFitxatge(): void {
    this.missatgeExit.set(null);
    this.errorGuardat.set(null);

    if (this.fitxatgeForm.invalid) {
      this.fitxatgeForm.markAllAsTouched();
      return;
    }

    this.guardant.set(true);
    const valors = this.fitxatgeForm.getRawValue();

    this.pokemonService
      .crearPokemon({
        ...valors,
        dataFitxatge: new Date()
      })
      .subscribe({
        next: (creat) => {
          this.guardant.set(false);
          this.desatCorrectament = true;
          this.fitxatgeForm.reset({
            nom: '',
            categoria: 'Drac',
            regio: 'Kanto',
            preuMercat: 50000,
            descripcio: '',
            esLlegendari: false
          });
          this.missatgeExit.set(`Fitxatge registrat: ${creat.nom} (#${creat.id}) ja és al catàleg!`);
        },
        error: () => {
          this.guardant.set(false);
          this.errorGuardat.set('No s\'ha pogut desar el fitxatge al servidor.');
        }
      });
  }

  tancarSessio(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}