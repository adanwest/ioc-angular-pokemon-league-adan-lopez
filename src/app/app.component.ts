import { Component, inject, signal } from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';
import { filter } from 'rxjs';

interface BreadcrumbItem {
  label: string;
  url: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class App {
  private readonly router = inject(Router);

  readonly breadcrumbs = signal<BreadcrumbItem[]>([
    { label: 'Inici', url: '/pokemons' }
  ]);

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.actualitzarBreadcrumbs(event.urlAfterRedirects);
      });
  }

  private actualitzarBreadcrumbs(url: string): void {
    const cleanUrl = url.split('?')[0];
    const segments = cleanUrl.split('/').filter(Boolean);
    const items: BreadcrumbItem[] = [{ label: 'Inici', url: '/pokemons' }];

    if (segments[0] === 'pokemons') {
      items.push({ label: 'Catàleg', url: '/pokemons' });
      if (segments[1]) {
        items.push({ label: `Fitxa #${segments[1]}`, url: cleanUrl });
      }
    } else if (segments[0] === 'gestio') {
      items.push({ label: 'Gestió de Fitxatges', url: '/gestio' });
    } else if (segments[0] === 'login') {
      items.push({ label: 'Accés', url: '/login' });
    }

    this.breadcrumbs.set(items);
  }
}