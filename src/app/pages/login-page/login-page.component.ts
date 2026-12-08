import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent {
  public readonly auth = inject(AuthService);

  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly parametres = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  public readonly returnUrl = computed(() => {
    const valor = this.parametres().get('returnUrl');

    if (!valor || !valor.startsWith('/') || valor.startsWith('//')) {
      return '/tasques';
    }

    const cami = valor.split(/[;?#]/)[0];

    return cami === '/login' || cami.startsWith('/login/')
      ? '/tasques'
      : valor;
  });

  public readonly formulari = this.fb.group({
    nom: ['', [Validators.required, Validators.pattern(/\S/)]],
    contrasenya: ['', Validators.required],
  });

  public readonly error = signal<string | null>(null);
  public readonly navegant = signal(false);

  public async entrar(): Promise<void> {
    if (this.navegant()) {
      return;
    }

    this.error.set(null);
    this.formulari.markAllAsTouched();

    if (this.formulari.invalid) {
      return;
    }

    const dades = this.formulari.getRawValue();

    if (!this.auth.iniciarSessio(dades.nom, dades.contrasenya)) {
      this.error.set('Usuari o contrasenya incorrectes.');
      return;
    }

    this.formulari.controls.contrasenya.reset('');
    await this.continuar();
  }

  public async continuar(): Promise<void> {
    if (this.navegant()) {
      return;
    }

    this.error.set(null);
    this.navegant.set(true);

    try {
      const correcte = await this.router.navigateByUrl(this.returnUrl());

      if (!correcte) {
        this.error.set("No s'ha pogut completar la navegació.");
      }
    } catch {
      this.error.set("No s'ha pogut obrir la pàgina sol·licitada.");
    } finally {
      this.navegant.set(false);
    }
  }

  public sortir(): void {
    this.auth.tancarSessio();
    this.formulari.reset();
    this.error.set(null);
  }
}