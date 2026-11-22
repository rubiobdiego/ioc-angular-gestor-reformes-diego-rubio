import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { LlistaTasquesComponent } from './components/llista-tasques/llista-tasques.component';
import { FiltresTasquesComponent } from './components/filtres-tasques/filtres-tasques.component';
import { FormulariNovaTascaComponent } from './components/formulari-nova-tasca/formulari-nova-tasca.component';
import { TasquesService } from './services/tasques.service';
import type { CriterisTasques } from './models/criteris-tasques.model';
import type { Tasca } from './models/tasca.model';

@Component({
  imports: [
    RouterOutlet,
    DatePipe,
    LlistaTasquesComponent,
    FiltresTasquesComponent,
    FormulariNovaTascaComponent,
  ],
  selector: 'app-root',
  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
})
export class App {
  public readonly serveiTasques = inject(TasquesService);
  public readonly nomAplicacio = 'Gestor de Reformes';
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

