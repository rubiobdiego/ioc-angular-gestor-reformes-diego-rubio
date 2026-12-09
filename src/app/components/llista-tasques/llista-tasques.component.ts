import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import type { Tasca } from '../../models/tasca.model';
import { TargetaTascaComponent } from '../targeta-tasca/targeta-tasca.component';

@Component({
  selector: 'app-llista-tasques',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [ScrollingModule, TargetaTascaComponent],
  templateUrl: './llista-tasques.component.html',
  styleUrl: './llista-tasques.component.scss',
})
export class LlistaTasquesComponent {
  @Input({ required: true }) public tasques: Tasca[] = [];
  @Input() public idSeleccionat: number | null = null;

  public readonly alcadaElement = 380;
  public readonly identificarTasca = (_index: number, tasca: Tasca): number => tasca.id;

  @Output() public readonly seleccionar = new EventEmitter<Tasca>();
}