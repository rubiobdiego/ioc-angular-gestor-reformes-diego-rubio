import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';

interface Molla {
  etiqueta: string;
  url: string;
}

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
})
export class App {
  public readonly nomAplicacio = 'Gestor de Reformes';

  private readonly router = inject(Router);

  private readonly urlActual = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd =>
        event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  public readonly enllacContingut = computed(() =>
    this.urlActual().split('#')[0] + '#contingut-principal',
  );

  public readonly molles = computed(() => {
    this.urlActual();

    const resultat: Molla[] = [];
    let actual = this.router.routerState.snapshot.root;
    let url = '';

    while (actual.firstChild) {
      actual = actual.firstChild;

      const tram = actual.url.map((segment) => segment.path).join('/');

      if (tram) {
        url += '/' + tram;
      }

      const etiqueta = actual.data['breadcrumb'];

      if (typeof etiqueta === 'string') {
        resultat.push({ etiqueta, url });
      }
    }

    return resultat;
  });
}