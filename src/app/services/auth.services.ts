import { Injectable, computed, signal } from '@angular/core';

export interface UsuariSessio {
  nom: string;
  rol: 'Entrenador' | 'Admin';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'pokemon_league_auth_v1';

  // Signal privat que manté l'usuari actual (inicialitzat des de localStorage)
  private readonly usuariSignal = signal<UsuariSessio | null>(this.carregarSessio());

  // Signals públics de només lectura per a components i guards
  readonly usuariActual = this.usuariSignal.asReadonly();
  readonly estaAutenticat = computed(() => this.usuariSignal() !== null);

  login(nomUsuari: string, contrasenya: string): boolean {
    const nomNet = nomUsuari.trim();
    const passNet = contrasenya.trim();

    // Validació simulada per a la pràctica (qualsevol usuari >= 3 caràcters i contrasenya >= 4)
    if (nomNet.length < 3 || passNet.length < 4) {
      return false;
    }

    const novaSessio: UsuariSessio = {
      nom: nomNet,
      rol: nomNet.toLowerCase() === 'admin' ? 'Admin' : 'Entrenador'
    };

    this.usuariSignal.set(novaSessio);
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(novaSessio));
    } catch (error) {
      console.error('Error en desar la sessió:', error);
    }

    return true;
  }

  logout(): void {
    this.usuariSignal.set(null);
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Error en esborrar la sessió:', error);
    }
  }

  private carregarSessio(): UsuariSessio | null {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UsuariSessio) : null;
    } catch {
      return null;
    }
  }
}