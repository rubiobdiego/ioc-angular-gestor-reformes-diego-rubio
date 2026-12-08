import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  Subject,
  catchError,
  combineLatest,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { EtiquetaCategoriaComponent } from '../../components/etiqueta-categoria/etiqueta-categoria.component';
import { TasquesService } from '../../services/tasques.service';
import type { Tasca } from '../../models/tasca.model';

interface EstatDetall {
  fase: 'carregant' | 'exit' | 'error';
  tasca: Tasca | null;
  error: string | null;
}

const ESTAT_CARREGA: EstatDetall = {
  fase: 'carregant',
  tasca: null,
  error: null,
};

@Component({
  selector: 'app-detall-page',
  imports: [DatePipe, RouterLink, EtiquetaCategoriaComponent],
  templateUrl: './detall-page.component.html',
  styleUrl: './detall-page.component.scss',
})
export class DetallPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly serveiTasques = inject(TasquesService);
  private readonly recarregues = new Subject<void>();

  public readonly pestanya = toSignal(
    this.route.queryParamMap.pipe(
      map((parametres) => parametres.get('tab') === 'planificacio'
        ? 'planificacio'
        : 'descripcio'),
    ),
    { initialValue: 'descripcio' },
  );

  public readonly estat = toSignal(
    combineLatest([
      this.route.paramMap.pipe(
        map((parametres) => parametres.get('id')),
        distinctUntilChanged(),
      ),
      this.recarregues.pipe(startWith(undefined)),
    ]).pipe(
      switchMap(([valor]) => {
        const id = Number(valor);

        if (!valor || !/^[1-9][0-9]*$/.test(valor)
          || !Number.isSafeInteger(id)) {
          return of<EstatDetall>({
            fase: 'error',
            tasca: null,
            error: "L'identificador de la tasca no és vàlid.",
          });
        }

        return this.serveiTasques.obtenirPerId(id).pipe(
          map((tasca): EstatDetall => ({
            fase: 'exit',
            tasca,
            error: null,
          })),
          catchError((error: unknown) => of<EstatDetall>({
            fase: 'error',
            tasca: null,
            error: this.missatgeError(error),
          })),
          startWith(ESTAT_CARREGA),
        );
      }),
    ),
    { initialValue: ESTAT_CARREGA },
  );

  public reintentar(): void {
    this.recarregues.next();
  }

  public tornar(): void {
    const parametres = this.route.snapshot.queryParamMap;

    void this.router.navigate(['/tasques'], {
      queryParams: {
        text: parametres.get('text'),
        categoria: parametres.get('categoria'),
      },
    });
  }

  private missatgeError(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status === 404) {
      return "No s'ha trobat aquesta tasca.";
    }

    return "No s'ha pogut carregar la tasca. "
      + "Comprova l'API i torna-ho a provar.";
  }
}