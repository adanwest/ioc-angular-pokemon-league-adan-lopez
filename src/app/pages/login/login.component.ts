import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.services';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class Login {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly errorLogin = signal<string | null>(null);

  readonly loginForm = new FormGroup({
    usuari: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)]
    }),
    contrasenya: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(4)]
    })
  });

  iniciarSessio(): void {
    this.errorLogin.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { usuari, contrasenya } = this.loginForm.getRawValue();
    const ok = this.authService.login(usuari, contrasenya);

    if (!ok) {
      this.errorLogin.set('Credencials no vàlides (mínim 3 caràcters d\'usuari i 4 de contrasenya).');
      return;
    }

    // Si veníem redirigits des d'una ruta protegida, hi tornem; si no, anem a /gestio
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/gestio';
    this.router.navigateByUrl(returnUrl);
  }

  tancarSessio(): void {
    this.authService.logout();
    this.loginForm.reset();
  }
}