import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LlistaTasquesComponent } from '../../components/llista-tasques/llista-tasques.component';
import { FiltresTasquesComponent } from '../../components/filtres-tasques/filtres-tasques.component';
import { TasquesService } from '../../services/tasques.service';
import type { CriterisTasques } from '../../models/criteris-tasques.model';
import type { Tasca } from '../../models/tasca.model';

@Component({
  imports: [
    DatePipe,
    LlistaTasquesComponent,
    FiltresTasquesComponent,
  ],
  selector: 'app-tasques-page',
  styleUrl: './tasques-page.component.scss',
  templateUrl: './tasques-page.component.html',
})
export class TasquesPageComponent {
  public readonly serveiTasques = inject(TasquesService);
  public readonly estatServei = this.serveiTasques.estat;

  private readonly idSeleccionat = signal<number | null>(null);

  public readonly tascaSeleccionada = computed(() => {
    const id = this.idSeleccionat();

    return this.estatServei().tasques.find((tasca) => tasca.id === id)
      ?? null;
  });

  constructor() {
    this.serveiTasques.carregarTot();
  }

  public seleccionarTasca(tasca: Tasca): void {
    this.idSeleccionat.set(tasca.id);
  }

  public aplicarFiltres(criteris: CriterisTasques): void {
    this.idSeleccionat.set(null);
    this.serveiTasques.cercar(criteris);
  }

  public restablirFiltres(): void {
    this.idSeleccionat.set(null);
    this.serveiTasques.carregarTot();
  }

  public reintentar(): void {
    this.serveiTasques.reintentar();
  }
}