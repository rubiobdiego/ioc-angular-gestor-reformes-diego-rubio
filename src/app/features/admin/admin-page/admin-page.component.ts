import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormulariNovaTascaComponent } from '../../../components/formulari-nova-tasca/formulari-nova-tasca.component';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-page',
  imports: [RouterLink, FormulariNovaTascaComponent],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent {
  public readonly auth = inject(AuthService);
}