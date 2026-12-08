import { Injectable, computed, signal } from '@angular/core';
import type { Usuari } from '../models/usuari.model';

export const CLAU_SESSIO = 'gestor-reformes.sessio';

const USUARI_SIMULAT = 'admin';
const CONTRASENYA_SIMULADA = 'ioc2026';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly errorIntern = signal(false);
  private readonly usuariIntern = signal<Usuari | null>(
    this.llegirSessio(),
  );

  public readonly usuari = this.usuariIntern.asReadonly();
  public readonly autenticat = computed(() => this.usuari() !== null);
  public readonly errorPersistencia = this.errorIntern.asReadonly();

  public iniciarSessio(nom: string, contrasenya: string): boolean {
    const nomNormalitzat = nom.trim().toLowerCase();

    if (nomNormalitzat !== USUARI_SIMULAT
      || contrasenya !== CONTRASENYA_SIMULADA) {
      return false;
    }

    const usuari: Usuari = {
      nom: USUARI_SIMULAT,
      rol: 'admin',
    };

    this.usuariIntern.set(usuari);
    this.guardarSessio(usuari);

    return true;
  }

  public tancarSessio(): void {
    this.usuariIntern.set(null);
    this.guardarSessio(null);
  }

  private llegirSessio(): Usuari | null {
    try {
      const text = localStorage.getItem(CLAU_SESSIO);

      if (text === null) {
        return null;
      }

      const dades: unknown = JSON.parse(text);

      if (typeof dades !== 'object' || dades === null) {
        return null;
      }

      const candidat = dades as Record<string, unknown>;

      if (candidat['nom'] !== USUARI_SIMULAT
        || candidat['rol'] !== 'admin') {
        return null;
      }

      return {
        nom: USUARI_SIMULAT,
        rol: 'admin',
      };
    } catch {
      this.errorIntern.set(true);
      return null;
    }
  }

  private guardarSessio(usuari: Usuari | null): void {
    try {
      if (usuari === null) {
        localStorage.removeItem(CLAU_SESSIO);
      } else {
        localStorage.setItem(CLAU_SESSIO, JSON.stringify(usuari));
      }

      this.errorIntern.set(false);
    } catch {
      this.errorIntern.set(true);
    }
  }
}