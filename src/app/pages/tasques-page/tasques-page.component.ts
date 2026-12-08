import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { distinctUntilChanged, map } from 'rxjs';
import { LlistaTasquesComponent } from '../../components/llista-tasques/llista-tasques.component';
import { FiltresTasquesComponent } from '../../components/filtres-tasques/filtres-tasques.component';
import { TasquesService } from '../../services/tasques.service';
import type { CriterisTasques } from '../../models/criteris-tasques.model';
import type { CategoriaTasca, Tasca } from '../../models/tasca.model';

const CATEGORIES: readonly CategoriaTasca[] = [
  'Preparació',
  'Instal·lacions',
  'Acabats',
  'Altres',
];

@Component({
  imports: [LlistaTasquesComponent, FiltresTasquesComponent],
  selector: 'app-tasques-page',
  styleUrl: './tasques-page.component.scss',
  templateUrl: './tasques-page.component.html',
})
export class TasquesPageComponent {
  public readonly serveiTasques = inject(TasquesService);
  public readonly estatServei = this.serveiTasques.estat;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly criterisInterns = signal<CriterisTasques>({ text: '', categoria: '' });
  public readonly criteris = this.criterisInterns.asReadonly();

  constructor() {
    this.route.queryParamMap.pipe(
      map((params): CriterisTasques => {
        const categoria = params.get('categoria');
        return {
          text: (params.get('text') ?? '').trim(),
          categoria: CATEGORIES.find((opcio) => opcio === categoria) ?? '',
        };
      }),
      distinctUntilChanged(
        (a, b) => a.text === b.text && a.categoria === b.categoria,
      ),
      takeUntilDestroyed(),
    ).subscribe((criteris) => {
      this.criterisInterns.set(criteris);
      this.serveiTasques.cercar(criteris);
    });
  }

  public aplicarFiltres(criteris: CriterisTasques): void {
    const nousCriteris = { ...criteris, text: criteris.text.trim() };
    const actuals = this.criteris();

    if (
      actuals.text === nousCriteris.text
      && actuals.categoria === nousCriteris.categoria
    ) {
      this.serveiTasques.cercar(nousCriteris);
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        text: nousCriteris.text || null,
        categoria: nousCriteris.categoria || null,
      },
      queryParamsHandling: 'merge',
    });
  }

  public restablirFiltres(): void {
    this.aplicarFiltres({ text: '', categoria: '' });
  }

  public seleccionarTasca(tasca: Tasca): void {
    const criteris = this.criteris();
    void this.router.navigate(['/tasques', tasca.id], {
      queryParams: {
        tab: 'descripcio',
        text: criteris.text || null,
        categoria: criteris.categoria || null,
      },
    });
  }

  public reintentar(): void {
    this.serveiTasques.reintentar();
  }
}