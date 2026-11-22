import {
  Component,
  DestroyRef,
  EventEmitter,
  Output,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TasquesService } from '../../services/tasques.service';
import type { TascaApi } from '../../models/tasca-api.model';
import type { Tasca } from '../../models/tasca.model';

@Component({
  selector: 'app-formulari-nova-tasca',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './formulari-nova-tasca.component.html',
  styleUrl: './formulari-nova-tasca.component.scss',
})
export class FormulariNovaTascaComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  public readonly serveiTasques = inject(TasquesService);
  public readonly tascaCreada = signal<Tasca | null>(null);

  @Output()
  public readonly creada = new EventEmitter<Tasca>();

  public readonly formulari = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.pattern(/\S/)]],
    descripcio: ['', Validators.maxLength(500)],
    categoria: ['preparacio', Validators.required],
    data_prevista: ['', Validators.required],
    hores_estimades: [1, [Validators.required, Validators.min(0)]],
  });

  public guardar(): void {
    if (this.formulari.invalid || this.serveiTasques.guardant()) {
      this.formulari.markAllAsTouched();
      return;
    }

    const dades = this.formulari.getRawValue();

    const novaTasca: Omit<TascaApi, 'id'> = {
      ...dades,
      nom: dades.nom.trim(),
      descripcio: dades.descripcio.trim(),
      estat: 'pendent',
      destacada: false,
    };

    this.tascaCreada.set(null);

    this.serveiTasques.crearTasca(novaTasca)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tasca) => {
          this.tascaCreada.set(tasca);
          this.formulari.reset();
          this.creada.emit(tasca);
        },
        error: () => {
          // El servei exposa el missatge amb errorGuardat().
        },
      });
  }

  public prepararNova(): void {
    this.formulari.reset();
    this.tascaCreada.set(null);
  }
}

