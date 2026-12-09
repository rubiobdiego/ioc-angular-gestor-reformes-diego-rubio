import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Tasca } from '../../models/tasca.model';

@Component({
  selector: 'app-resum-estadistiques',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl class="resum">
      <div>
        <dt>Total de tasques</dt>
        <dd>{{ resum().total }}</dd>
      </div>
      <div>
        <dt>Pendents</dt>
        <dd>{{ resum().pendents }}</dd>
      </div>
      <div>
        <dt>En curs</dt>
        <dd>{{ resum().enCurs }}</dd>
      </div>
      <div>
        <dt>Completades</dt>
        <dd>{{ resum().completades }}</dd>
      </div>
      <div>
        <dt>Hores estimades</dt>
        <dd>{{ resum().hores }} h</dd>
      </div>
    </dl>
  `,
  styles: [`
    :host {
      display: block;
    }

    .resum {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
      margin: 24px 0 0;
    }

    .resum > div {
      padding: 20px;
      border: 1px solid #d6dfe8;
      border-radius: 8px;
      background-color: white;
    }

    dt {
      font-weight: bold;
    }

    dd {
      margin: 12px 0 0;
      color: #235789;
      font-size: 1.8rem;
      font-weight: bold;
    }
  `],
})
export class ResumEstadistiquesComponent {
  public readonly tasques = input.required<readonly Tasca[]>();

  public readonly resum = computed(() => {
    const tasques = this.tasques();
    return {
      total: tasques.length,
      pendents: tasques.filter((tasca) => tasca.estat === 'Pendent').length,
      enCurs: tasques.filter((tasca) => tasca.estat === 'En curs').length,
      completades: tasques.filter((tasca) =>
        tasca.estat === 'Completada').length,
      hores: tasques.reduce((total, tasca) =>
        total + tasca.horesEstimades, 0),
    };
  });
}