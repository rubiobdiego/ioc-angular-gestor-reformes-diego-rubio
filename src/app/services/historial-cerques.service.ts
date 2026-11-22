import { Injectable, signal } from '@angular/core';
import type { CriterisTasques } from '../models/criteris-tasques.model';

export const CLAU_HISTORIAL_CERQUES = 'gestor-reformes.historial-cerques';
const MAXIM_CERQUES = 5;

const CATEGORIES_VALIDES: readonly string[] = [
  '',
  'Preparació',
  'Instal·lacions',
  'Acabats',
  'Altres',
];

function esCerca(valor: unknown): valor is CriterisTasques {
  if (typeof valor !== 'object' || valor === null) {
    return false;
  }

  const dades = valor as Record<string, unknown>;

  return typeof dades['text'] === 'string'
    && typeof dades['categoria'] === 'string'
    && CATEGORIES_VALIDES.includes(dades['categoria']);
}

function mateixaCerca(
  anterior: CriterisTasques | undefined,
  nova: CriterisTasques,
): boolean {
  return anterior !== undefined
    && anterior.text.toLowerCase() === nova.text.toLowerCase()
    && anterior.categoria === nova.categoria;
}

@Injectable({
  providedIn: 'root',
})
export class HistorialCerquesService {
  private readonly errorIntern = signal(false);
  private readonly dades = signal<CriterisTasques[]>(this.llegir());

  public readonly cerques = this.dades.asReadonly();
  public readonly errorPersistencia = this.errorIntern.asReadonly();

  public afegir(criteris: CriterisTasques): void {
    const nova: CriterisTasques = {
      text: criteris.text.trim(),
      categoria: criteris.categoria,
    };

    if (nova.text.length < 3 || mateixaCerca(this.dades()[0], nova)) {
      return;
    }

    const actualitzat = [nova, ...this.dades()].slice(0, MAXIM_CERQUES);
    this.dades.set(actualitzat);

    try {
      localStorage.setItem(
        CLAU_HISTORIAL_CERQUES,
        JSON.stringify(actualitzat),
      );

      this.errorIntern.set(false);
    } catch {
      this.errorIntern.set(true);
    }
  }

  private llegir(): CriterisTasques[] {
    try {
      const text = localStorage.getItem(CLAU_HISTORIAL_CERQUES);

      if (text === null) {
        return [];
      }

      const dades: unknown = JSON.parse(text);

      if (!Array.isArray(dades)) {
        return [];
      }

      const cerques: CriterisTasques[] = [];

      for (const valor of dades) {
        if (!esCerca(valor)) {
          continue;
        }

        const cerca: CriterisTasques = {
          text: valor.text.trim(),
          categoria: valor.categoria,
        };

        if (cerca.text.length < 3 || mateixaCerca(cerques.at(-1), cerca)) {
          continue;
        }

        cerques.push(cerca);

        if (cerques.length === MAXIM_CERQUES) {
          break;
        }
      }

      return cerques;
    } catch {
      this.errorIntern.set(true);
      return [];
    }
  }
}