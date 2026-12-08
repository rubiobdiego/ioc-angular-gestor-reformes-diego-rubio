import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Subject,
  catchError,
  defer,
  finalize,
  map,
  of,
  startWith,
  switchMap,
  tap,
  throwError,
} from 'rxjs';
import type { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { adaptarTascaApi } from '../adaptadors/tasca.adaptador';
import type { CriterisTasques } from '../models/criteris-tasques.model';
import type { TascaApi } from '../models/tasca-api.model';
import type { Tasca } from '../models/tasca.model';

export interface EstatTasques {
  fase: 'inicial' | 'carregant' | 'exit' | 'error';
  tasques: Tasca[];
  total: number;
  error: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class TasquesService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/tasques';
  private readonly consultes = new Subject<CriterisTasques>();

  private ultimaConsulta: CriterisTasques = {
    text: '',
    categoria: '',
  };

  private readonly estatIntern = signal<EstatTasques>({
    fase: 'inicial',
    tasques: [],
    total: 0,
    error: null,
  });

  private readonly guardantIntern = signal(false);
  private readonly errorGuardatIntern = signal<string | null>(null);

  public readonly estat = this.estatIntern.asReadonly();
  public readonly guardant = this.guardantIntern.asReadonly();
  public readonly errorGuardat = this.errorGuardatIntern.asReadonly();

  constructor() {
    this.consultes.pipe(
      switchMap((criteris) => {
        const carregant: EstatTasques = {
          fase: 'carregant',
          tasques: [],
          total: 0,
          error: null,
        };

        return this.obtenirTasques().pipe(
          map((tasques): EstatTasques => {
            const text = criteris.text.toLowerCase();
            const visibles = tasques.filter((tasca) => {
              const contingut = (
                tasca.titol + ' ' + tasca.descripcio
              ).toLowerCase();

              return contingut.includes(text)
                && (criteris.categoria === ''
                  || tasca.categoria === criteris.categoria);
            });

            return {
              fase: 'exit',
              tasques: visibles,
              total: tasques.length,
              error: null,
            };
          }),
          catchError((error: unknown) => {
            const estatError: EstatTasques = {
              fase: 'error',
              tasques: [],
              total: 0,
              error: this.missatgeError(error),
            };

            return of(estatError);
          }),
          startWith(carregant),
        );
      }),
      takeUntilDestroyed(),
    ).subscribe((estat) => this.estatIntern.set(estat));
  }

  public obtenirTasquesApi(): Observable<TascaApi[]> {
    return this.http.get<TascaApi[]>(this.url);
  }

  public obtenirTasques(): Observable<Tasca[]> {
    return this.obtenirTasquesApi().pipe(
      map((tasques) => tasques.map(adaptarTascaApi)),
    );
  }

  public obtenirPerId(id: number): Observable<Tasca> {
    return this.http.get<TascaApi>(this.url + '/' + id).pipe(
      map(adaptarTascaApi),
    );
  }

  public cercar(criteris: CriterisTasques): void {
    this.ultimaConsulta = {
      text: criteris.text.trim(),
      categoria: criteris.categoria,
    };

    this.consultes.next({ ...this.ultimaConsulta });
  }

  public carregarTot(): void {
    this.cercar({ text: '', categoria: '' });
  }

  public reintentar(): void {
    this.consultes.next({ ...this.ultimaConsulta });
  }

  public crearTasca(novaTasca: Omit<TascaApi, 'id'>): Observable<Tasca> {
    return defer(() => {
      this.guardantIntern.set(true);
      this.errorGuardatIntern.set(null);

      return this.http.post<TascaApi>(this.url, novaTasca).pipe(
        map(adaptarTascaApi),
        tap(() => this.reintentar()),
        catchError((error: unknown) => {
          this.errorGuardatIntern.set(this.missatgeError(error));
          return throwError(() => error);
        }),
        finalize(() => this.guardantIntern.set(false)),
      );
    });
  }

  private missatgeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return "No s'ha pogut connectar amb l'API. "
          + 'Comprova que npm run api està en marxa.';
      }

      return "L'API ha retornat un error (" + error.status + ').';
    }

    return "No s'han pogut preparar les dades rebudes.";
  }
}