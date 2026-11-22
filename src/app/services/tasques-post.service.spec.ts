import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { TasquesService } from './tasques.service';
import type { TascaApi } from '../models/tasca-api.model';
import type { Tasca } from '../models/tasca.model';

describe('TasquesService: creació', () => {
  let servei: TasquesService;
  let http: HttpTestingController;

  const url = environment.apiUrl + '/tasques';

  const nova: Omit<TascaApi, 'id'> = {
    nom: ' Revisar acabats finals ',
    descripcio: 'Comprovar els acabats.',
    categoria: 'ACABATS',
    data_prevista: '2026-11-16',
    estat: 'pendent',
    hores_estimades: '2',
    destacada: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });

    servei = TestBed.inject(TasquesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('envia el POST, adapta la resposta i recarrega les dades', () => {
    const rebudes: Tasca[] = [];

    servei.crearTasca(nova).subscribe((tasca) => rebudes.push(tasca));

    expect(servei.guardant()).toBe(true);

    const peticio = http.expectOne(url);
    expect(peticio.request.method).toBe('POST');
    expect(peticio.request.body).toEqual(nova);
    peticio.flush({ ...nova, id: 11 });

    expect(rebudes[0]).toMatchObject({
      id: 11,
      titol: 'Revisar acabats finals',
      categoria: 'Acabats',
      estat: 'Pendent',
      horesEstimades: 2,
    });
    expect(servei.guardant()).toBe(false);
    expect(servei.errorGuardat()).toBeNull();

    const recarrega = http.expectOne(url);
    expect(recarrega.request.method).toBe('GET');
    recarrega.flush([{ ...nova, id: 11 }]);

    expect(servei.estat().fase).toBe('exit');
    expect(servei.estat().tasques[0].id).toBe(11);
  });

  it('mostra un error si el POST falla i finalitza el guardat', () => {
    let haFallat = false;

    servei.crearTasca(nova).subscribe({
      error: () => { haFallat = true; },
    });

    http.expectOne(url).flush(
      'No disponible',
      { status: 503, statusText: 'Service Unavailable' },
    );

    expect(haFallat).toBe(true);
    expect(servei.guardant()).toBe(false);
    expect(servei.errorGuardat()).toBeTruthy();
    http.expectNone(url);
  });
});

