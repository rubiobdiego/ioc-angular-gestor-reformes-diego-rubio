import type {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
} from '@angular/forms';
import { catchError, map, of, switchMap, take, timer } from 'rxjs';
import type { TasquesService } from '../services/tasques.service';

export const DEBOUNCE_CERCA_MS = 400;

function llegirText(control: AbstractControl): string {
  const valor: unknown = control.value;
  return typeof valor === 'string' ? valor.trim() : '';
}

export function longitudCercaValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const text = llegirText(control);

  if (text.length === 0) {
    return { required: true };
  }

  if (text.length < 3) {
    return {
      minlength: {
        requiredLength: 3,
        actualLength: text.length,
      },
    };
  }

  return null;
}

export function cercaExisteixValidator(
  servei: TasquesService,
): AsyncValidatorFn {
  return (control) => {
    const text = llegirText(control).toLowerCase();

    if (text.length < 3) {
      return of(null);
    }

    return timer(DEBOUNCE_CERCA_MS).pipe(
      switchMap(() => servei.obtenirTasques()),
      map((tasques): ValidationErrors | null => {
        const existeix = tasques.some((tasca) => {
          const contingut = (
            tasca.titol + ' ' + tasca.descripcio
          ).toLowerCase();

          return contingut.includes(text);
        });

        return existeix ? null : { senseResultats: true };
      }),
      catchError(() => of<ValidationErrors>({ apiNoDisponible: true })),
      take(1),
    );
  };
}