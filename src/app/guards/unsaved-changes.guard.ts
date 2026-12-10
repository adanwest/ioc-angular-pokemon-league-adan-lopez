import { CanDeactivateFn } from '@angular/router';

export interface PotSortirDeRuta {
  teCanvisPendents(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<PotSortirDeRuta> = (component) => {
  if (component.teCanvisPendents && component.teCanvisPendents()) {
    return window.confirm(
      'Tens dades del nou fitxatge sense desar. Segur que vols sortir i perdre els canvis?'
    );
  }
  return true;
};