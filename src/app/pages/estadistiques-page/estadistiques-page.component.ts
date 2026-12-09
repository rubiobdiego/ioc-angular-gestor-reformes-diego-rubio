import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  Subject,
  catchError,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { TasquesService } from '../../services/tasques.service';
import type { Tasca } from '../../models/tasca.model';
import { ResumEstadistiquesComponent } from '../../components/resum-estadistiques/resum-estadistiques.component';

interface EstatEstadistiques {
  fase: 'carregant' | 'exit' | 'error';
  tasques: Tasca[];
  error: string | null;
}

const ESTAT_CARREGA: EstatEstadistiques = {
  fase: 'carregant',
  tasques: [],
  error: null,
};

@Component({
  selector: 'app-estadistiques-page',
  imports: [ResumEstadistiquesComponent],
  templateUrl: './estadistiques-page.component.html',
  styleUrl: './estadistiques-page.component.scss',
})
export class EstadistiquesPageComponent {
  private readonly serveiTasques = inject(TasquesService);
  private readonly recarregues = new Subject<void>();

  public readonly estat = toSignal(
    this.recarregues.pipe(
      startWith(undefined),
      switchMap(() => this.serveiTasques.obtenirTasques().pipe(
        map((tasques): EstatEstadistiques => ({
          fase: 'exit',
          tasques,
          error: null,
        })),
        catchError(() => of<EstatEstadistiques>({
          fase: 'error',
          tasques: [],
          error: "No s'han pogut carregar les estadístiques. "
            + "Comprova que l'API està en marxa i torna-ho a provar.",
        })),
        startWith(ESTAT_CARREGA),
      )),
    ),
    { initialValue: ESTAT_CARREGA },
  );

  public reintentar(): void {
    this.recarregues.next();
  }
}