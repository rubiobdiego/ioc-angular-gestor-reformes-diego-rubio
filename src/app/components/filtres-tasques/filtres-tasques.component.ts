import { Component, EventEmitter, Input, Output, inject, type OnDestroy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import type { CategoriaTasca } from '../../models/tasca.model';
import type { CriterisTasques } from '../../models/criteris-tasques.model';
import { TasquesService } from '../../services/tasques.service';
import { HistorialCerquesService } from '../../services/historial-cerques.service';
import {
  cercaExisteixValidator,
  longitudCercaValidator,
} from '../../validadors/cerca.validator';

@Component({
  selector: 'app-filtres-tasques',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './filtres-tasques.component.html',
  styleUrl: './filtres-tasques.component.scss',
})
export class FiltresTasquesComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly serveiTasques = inject(TasquesService);

  public readonly historial = inject(HistorialCerquesService);

  public readonly categories: CategoriaTasca[] = [
    'Preparació',
    'Instal·lacions',
    'Acabats',
    'Altres',
  ];

  public readonly formulari = this.fb.nonNullable.group({
    text: this.fb.nonNullable.control('', {
      validators: [longitudCercaValidator],
      asyncValidators: [cercaExisteixValidator(this.serveiTasques)],
    }),
    categoria: this.fb.nonNullable.control<CategoriaTasca | ''>(''),
  });

  public readonly estatFormulari = toSignal(
    this.formulari.statusChanges,
    { initialValue: this.formulari.status },
  );

  @Input()
  public set criterisInicials(criteris: CriterisTasques) {
    const valors = this.formulari.getRawValue();
    if (valors.text === criteris.text && valors.categoria === criteris.categoria) {
      return;
    }

    if (valors.text !== criteris.text) {
      this.formulari.controls.text.setValue(criteris.text);
    }
    if (valors.categoria !== criteris.categoria) {
      this.formulari.controls.categoria.setValue(criteris.categoria);
    }
    this.formulari.markAsPristine();
    this.formulari.markAsUntouched();
  }

  @Output()
  public readonly aplicarFiltres = new EventEmitter<CriterisTasques>();

  @Output()
  public readonly restablirFiltres = new EventEmitter<void>();

  public get mostrarErrors(): boolean {
    const text = this.formulari.controls.text;
    return (text.dirty || text.touched) && text.invalid;
  }

  public aplicar(): void {
    this.formulari.markAllAsTouched();

    if (!this.formulari.valid) {
      return;
    }

    const dades = this.formulari.getRawValue();
    const criteris: CriterisTasques = {
      text: dades.text.trim(),
      categoria: dades.categoria,
    };

    this.historial.afegir(criteris);
    this.aplicarFiltres.emit(criteris);
  }

  public restablir(): void {
    this.formulari.reset({ text: '', categoria: '' });
    this.restablirFiltres.emit();
  }

  public recuperar(cerca: CriterisTasques): void {
    this.formulari.setValue({ ...cerca });
    this.formulari.markAllAsTouched();
  }

  public revalidar(): void {
    this.formulari.controls.text.updateValueAndValidity();
  }

  public ngOnDestroy(): void {
    const text = this.formulari.controls.text;
    text.clearAsyncValidators();
    text.updateValueAndValidity({ emitEvent: false });
  }
}