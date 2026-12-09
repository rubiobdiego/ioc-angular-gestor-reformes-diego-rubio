# Gestor de Reformes

## Autor i projecte

Diego Alexander Rubio Beltran. Projecte de Programació Avançada amb Angular
(EAC1–EAC4, unitat 4 / RA4).

Aplicació per consultar les tasques d'una reforma, cercar per text i categoria,
obrir el detall i la planificació d'una tasca, veure estadístiques i crear tasques
des d'una zona de gestió protegida. L'API local de json-server conté 11 tasques
després de la prova de creació de l'EAC3.

- Carpeta: `ioc-angular-gestor-reformes-diego-rubio`.
- Branca del lliurament: `ra4-navegacio`.
- [Repositori públic](https://github.com/rubiobdiego/ioc-angular-gestor-reformes-diego-rubio).
- [Branca ra4-navegacio](https://github.com/rubiobdiego/ioc-angular-gestor-reformes-diego-rubio/tree/ra4-navegacio).

## Entorn i execució

Node.js 24.15.0 o superior, npm 11.x, Angular CLI 22.x, Angular 22.x,
TypeScript 6.x, Angular CDK 22.x, json-server 0.17.4 i Vitest 5.x.
Components standalone, SCSS i aplicació sense SSR.

Per instal·lar el projecte des de zero, executeu les comandes per separat:

```cmd
git clone --branch ra4-navegacio https://github.com/rubiobdiego/ioc-angular-gestor-reformes-diego-rubio.git
```

```cmd
cd ioc-angular-gestor-reformes-diego-rubio
```

```cmd
npm install
```

En un primer terminal dins del projecte, engegueu l'API:

```cmd
npm run api
```

En un segon terminal, engegueu Angular:

```cmd
ng serve
```

Aplicació: http://localhost:4200/; API: http://localhost:4301/tasques.
L'API llegeix i actualitza `tools/api/tasques.json`; l'URL base és a
`src/environments/environment.ts`. Un POST vàlid persisteix la tasca al JSON.

Per comprovar la compilació i les proves:

```cmd
npm run build
```

```cmd
npm test -- --watch=false
```

Les set proves actuals cobreixen el component principal (2), les consultes
del servei (3) i la creació amb POST (2). El build queda a
`dist/ioc-angular-gestor-reformes-diego-rubio`.

## Navegació i accés

El mapa és a `src/app/app.routes.ts`; les rutes de gestió estan a
`src/app/features/admin/admin.routes.ts`. La capçalera ofereix quatre
destinacions amb `RouterLink` i `RouterLinkActive`: Tasques,
Estadístiques, Gestió i Accés. `App` genera el fil d'Ariadna a partir de
`data.breadcrumb` de la ruta activa.

| Ruta | Component o secció | Accés i funció |
| --- | --- | --- |
| `/` | Redirecció | Porta a `/tasques`. |
| `/tasques` | `TasquesPageComponent` | Pública; catàleg, cerca i filtre. `loadComponent`. |
| `/tasques/:id` | `DetallPageComponent` | Pública; detall d'una tasca de l'API. `loadComponent`. |
| `/estadistiques` | `EstadistiquesPageComponent` | Pública; resum de totes les tasques. `loadComponent`. |
| `/login` | `LoginPageComponent` | Pública; accés simulat i retorn a la ruta sol·licitada. `loadComponent`. |
| `/admin/nova` | Secció `admin` → `AdminPageComponent` | Protegida per `authGuard`; `loadChildren` i formulari de creació. |
| `**` | Redirecció comodí | Porta a `/tasques`. |

El llistat llegeix `?text=bany&categoria=Acabats` de la URL i recupera
els filtres en tornar del detall o en prémer F5. Els botons de cerca i
les targetes naveguen programàticament amb `Router`.
`/tasques/10?tab=planificacio` mostra la pestanya de planificació;
`tab=descripcio` mostra la descripció. El canvi de pestanya conserva
`text` i `categoria` per tornar al llistat filtrat.

La ruta `/admin/nova` està protegida per
`src/app/guards/auth.guard.ts` (`CanActivateFn`). Sense sessió, redirigeix
a `/login?returnUrl=%2Fadmin%2Fnova`. Després d'un accés correcte, el
formulari retorna a la destinació demanada. Credencials **simulades**:
usuari `admin`, contrasenya `ioc2026`. L'estat reactiu és un `signal`
a `src/app/services/auth.service.ts`; es restaura la sessió amb
`localStorage`. És una simulació al navegador per a l'exercici.

## Arquitectura i dades

| Directori | Responsabilitat |
| --- | --- |
| `src/app/pages/` | Pàgines públiques de tasques, detall, estadístiques i login. |
| `src/app/features/admin/` | Rutes i pàgina de gestió carregades amb `loadChildren`. |
| `src/app/components/` | Formularis, llista, targeta, etiqueta i resum reutilitzables. |
| `src/app/services/` | Peticions HTTP, autenticació simulada i historial de cerques. |
| `src/app/models/` | Tipus de tasca, API, criteris i usuari. |
| `src/app/adaptadors/` | Normalització de tasques rebudes de l'API. |
| `src/app/guards/` | Protecció de la zona de gestió. |
| `src/app/validadors/` | Validació síncrona i asíncrona de la cerca. |
| `tools/api/` | Fitxer JSON i servidor de dades local. |
| `docs/` | Documentació dels serveis, models i formularis de l'EAC3. |

`TasquesService` encapsula GET i POST, adapta les dades i gestiona
càrrega, error i reintent. `switchMap` cancel·la la consulta anterior
quan es canvien els criteris. El formulari de cerca és reactiu: text
d'almenys tres caràcters, validació contra l'API i historial de les
cinc últimes cerques vàlides a `localStorage`. Recuperar una entrada
omple el formulari; cal aplicar-la per actualitzar la URL.

El formulari de creació només es mostra a la zona protegida. Les
tasques noves s'envien amb POST i es creen amb l'estat Pendent.
Hi ha missatges de càrrega, error i confirmació, botó Reintentar,
enllaç per saltar al contingut, etiquetes associades als controls i
focus visible.

## Càrrega i rendiment

`src/app/app.config.ts` configura
`provideRouter(routes, withPreloading(PreloadAllModules))`.
Les pàgines utilitzen `loadComponent` i la secció `admin` utilitza
`loadChildren` amb `admin.routes.ts`. La precàrrega pot descarregar
rutes en segon pla després de l'entrada inicial; no substitueix el
guard que protegeix la vista de gestió.

`LlistaTasquesComponent` i `TargetaTascaComponent` declaren
`ChangeDetectionStrategy.OnPush` explícitament. L'estat del servei
s'ofereix amb signals i les consultes retornen nous arrays de
tasques per a les entrades dels components.

`LlistaTasquesComponent` utilitza `ScrollingModule` d'Angular CDK,
`cdk-virtual-scroll-viewport`, `*cdkVirtualFor` i `trackBy` per ID.
`itemSize=380` coincideix amb l'alçada CSS de cada fila (380 px);
el viewport només munta les targetes visibles i el buffer proper.
Amb 11 tasques l'avantatge és modest, però evita un DOM proporcional
a una llista futura molt més gran. La llista té desplaçament propi.

`EstadistiquesPageComponent` utilitza `@defer (on viewport)` per
carregar `ResumEstadistiquesComponent` quan el resum és visible.
Mentrestant hi ha un placeholder; el component de resum es genera
en un chunk propi. Els totals continuen calculant-se sobre totes
les tasques de l'API, independentment del filtre del llistat.

Build de producció de l'EAC4 (09/12/2026, `npm run build`):

| Mètrica o chunk | Mida raw | Transferència estimada |
| --- | ---: | ---: |
| Càrrega inicial total | 306,42 kB | 85,40 kB |
| `main` | 133,72 kB | 34,79 kB |
| Chunk inicial compartit | 172,70 kB | 50,61 kB |
| `tasques-page-component` | 42,57 kB | 11,48 kB |
| `admin-page-component` | 8,23 kB | 2,65 kB |
| `login-page-component` | 5,48 kB | 2,06 kB |
| `detall-page-component` | 5,39 kB | 2,02 kB |
| `estadistiques-page-component` | 2,79 kB | 1,24 kB |
| `resum-estadistiques-component` | 1,60 kB | 721 bytes |
| `admin-routes` | 191 bytes | 191 bytes |

Abans de CDK i `@defer`, el build tenia 286,09 kB inicials;
ara en té 306,42 kB (+20,33 kB). Per tant, no hi ha una reducció
de bytes inicials: la virtualització redueix els nodes renderitzats
i el resum diferit reparteix la càrrega de la secció d'estadístiques.
Els noms i les mides dels fitxers poden variar en builds posteriors.

## Documentació anterior

- [Serveis i API](docs/serveis.md).
- [Models i adaptador](docs/models.md).
- [Formularis i validacions](docs/formularis.md).

Les captures de navegació, protecció, llista virtual i build s'inclouen
al document de resposta de l'EAC4.