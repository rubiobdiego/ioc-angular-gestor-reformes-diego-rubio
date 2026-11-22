import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { TasquesService } from './tasques.service';
import type { TascaApi } from '../models/tasca-api.model';

describe('TasquesService: consultes', () => {
  let servei: TasquesService;
  let http: HttpTestingController;

  const url = environment.apiUrl + '/tasques';

  const tascaApi: TascaApi = {
    id: 1,
    nom: ' Protegir paviments i mobles ',
    descripcio: ' Cobrir les zones de pas. ',
    categoria: ' preparacio ',
    data_prevista: '2026-11-02',
    estat: 'completada',
    hores_estimades: ' 2 ',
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

  it('mostra càrrega i exposa les dades adaptades del GET', () => {
    servei.carregarTot();

    expect(servei.estat().fase).toBe('carregant');

    const peticio = http.expectOne(url);
    expect(peticio.request.method).toBe('GET');
    peticio.flush([tascaApi]);

    expect(servei.estat().fase).toBe('exit');
    expect(servei.estat().total).toBe(1);
    expect(servei.estat().tasques[0]).toMatchObject({
      id: 1,
      titol: 'Protegir paviments i mobles',
      categoria: 'Preparació',
      estat: 'Completada',
      horesEstimades: 2,
      destacada: false,
    });
  });

  it('cancel·la la consulta anterior amb switchMap', () => {
    servei.cercar({ text: 'bany', categoria: '' });
    const primera = http.expectOne(url);

    servei.cercar({ text: 'protegir', categoria: 'Preparació' });

    expect(primera.cancelled).toBe(true);

    const ultima = http.expectOne(url);
    ultima.flush([
      tascaApi,
      {
        ...tascaApi,
        id: 2,
        nom: 'Segellar juntes del bany',
        categoria: 'acabats',
      },
      {
        ...tascaApi,
        id: 3,
        categoria: 'acabats',
      },
    ]);

    expect(servei.estat().tasques.map((tasca) => tasca.id))
      .toEqual([1]);
    expect(servei.estat().total).toBe(3);
  });

  it('gestiona errors i reintenta conservant els últims criteris', () => {
    servei.cercar({ text: 'bany', categoria: 'Acabats' });

    http.expectOne(url).flush(
      'Error del servidor',
      { status: 500, statusText: 'Internal Server Error' },
    );

    expect(servei.estat().fase).toBe('error');
    expect(servei.estat().error).toBeTruthy();

    servei.reintentar();

    expect(servei.estat().fase).toBe('carregant');

    http.expectOne(url).flush([
      tascaApi,
      {
        ...tascaApi,
        id: 10,
        nom: 'Segellar juntes del bany',
        categoria: 'acabats',
      },
    ]);

    expect(servei.estat().fase).toBe('exit');
    expect(servei.estat().tasques.map((tasca) => tasca.id))
      .toEqual([10]);
    expect(servei.estat().total).toBe(2);
    expect(servei.estat().error).toBeNull();
  });
});

