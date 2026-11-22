# Gestor de Reformes

## Autor i descripció

Diego Alexander Rubio Beltran.

Projecte de Programació Avançada amb Angular, EAC3 de la unitat 3 (RA3).

L'aplicació permet consultar tasques de reformes, cercar per text i categoria,
veure el detall d'una tasca i crear-ne de noves.

Les dades s'obtenen d'una API local amb json-server. El fitxer de dades conté
11 tasques després de la prova de creació amb POST.

## Versions utilitzades

| Eina | Versió |
| --- | --- |
| Node.js | 24.15.0 |
| npm | 11.12.1 |
| Angular CLI | 22.2.1 |
| Angular | 22.2.1 |
| TypeScript | 6.0.3 |
| Git | 2.54.0.windows.1 |
| json-server | 0.17.4 |
| Vitest | 5.0.3 |

## Projecte i branca

- Carpeta: ioc-angular-gestor-reformes-diego-rubio
- Branca de treball: ra3-serveis
- Components standalone, routing i estils SCSS.
- Projecte sense SSR.

[Repositori públic](https://github.com/rubiobdiego/ioc-angular-gestor-reformes-diego-rubio)

[Branca ra3-serveis](https://github.com/rubiobdiego/ioc-angular-gestor-reformes-diego-rubio/tree/ra3-serveis)

## Comanda original de creació

~~~cmd
ng new ioc-angular-gestor-reformes-diego-rubio --routing --style=scss --ssr=false --standalone=true --file-name-style-guide=2016 --skip-git=true --package-manager=npm --defaults
~~~

## Instal·lació

Per descarregar la branca de l'EAC3 i instal·lar les dependències,
executeu les comandes una per una:

~~~cmd
git clone --branch ra3-serveis https://github.com/rubiobdiego/ioc-angular-gestor-reformes-diego-rubio.git
~~~

~~~cmd
cd ioc-angular-gestor-reformes-diego-rubio
~~~

~~~cmd
npm install
~~~

## Execució de l'API i d'Angular

Cal mantenir dos terminals oberts dins de la carpeta del projecte.

En el primer terminal, arrenqueu l'API:

~~~cmd
npm run api
~~~

En el segon terminal, arrenqueu Angular:

~~~cmd
ng serve
~~~

- Aplicació: [http://localhost:4200](http://localhost:4200)
- API de tasques: [http://localhost:4301/tasques](http://localhost:4301/tasques)
- Fitxer de dades: tools/api/tasques.json
- URL base centralitzada a src/environments/environment.ts

json-server és una dependència local del projecte. Les tasques creades amb
POST es guarden al fitxer JSON.

## Proves i compilació

Per executar les proves una vegada:

~~~cmd
npm test -- --watch=false
~~~

Hi ha 7 proves: 2 del component principal, 3 de les consultes del servei
i 2 de la creació amb POST.

Per generar la compilació de producció:

~~~cmd
npm run build
~~~

El resultat es genera dins de dist/ioc-angular-gestor-reformes-diego-rubio.

## Serveis, models i dades

- src/app/services/tasques.service.ts: peticions GET i POST, adaptació de dades,
  filtratge, estats de càrrega i error, i reintent de l'última consulta.
- src/app/services/historial-cerques.service.ts: historial amb localStorage.
- src/app/models/tasca-api.model.ts: estructura de la resposta de l'API.
- src/app/models/tasca.model.ts: model intern de l'aplicació.
- src/app/models/criteris-tasques.model.ts: criteris de cerca.
- src/app/adaptadors/tasca.adaptador.ts: normalització de les dades.

El flux de consultes utilitza switchMap per cancel·lar la petició anterior
quan arriba una consulta nova. HttpClient queda encapsulat al servei.
En aquest projecte Angular 22 s'utilitza sense afegir provideHttpClient()
a app.config.ts.

## Components i formularis

Els components es troben a src/app/components:

- LlistaTasquesComponent: mostra les tasques i transmet la selecció.
- TargetaTascaComponent: mostra el resum d'una tasca.
- EtiquetaCategoriaComponent: mostra la categoria.
- FiltresTasquesComponent: formulari reactiu de cerca i historial.
- FormulariNovaTascaComponent: formulari reactiu per crear tasques.

Els formularis utilitzen ReactiveFormsModule.

La cerca exigeix almenys 3 caràcters després de netejar els espais.
El validador de src/app/validadors/cerca.validator.ts comprova les
coincidències a l'API amb una espera de 400 ms.

El botó Aplicar queda desactivat mentre la cerca és invàlida o s'està validant.
Restablir neteja els filtres i recupera totes les tasques.

L'historial conserva les cinc últimes cerques vàlides i evita duplicats
consecutius. Utilitza la clau gestor-reformes.historial-cerques.
Una entrada recupera el text i la categoria al formulari; després es poden
aplicar els filtres.

El formulari de creació envia un POST, mostra la confirmació amb l'ID rebut
i recarrega l'última consulta aplicada.

## Errors, accessibilitat i disseny responsive

- Banner d'error si falla la càrrega i botó Reintentar amb els últims criteris.
- Missatges de càrrega, validació, error i confirmació.
- Plantilles amb @if, @else i @for amb track.
- Enllaç Saltar al contingut principal i focus visible.
- Etiquetes label associades als camps.
- Ús de role="status", role="alert" i aria-live.
- Llista i detall amb CSS Grid; a 760 px o menys passen a una columna.
- Camps i botons que s'adapten a l'espai disponible.

## Documentació tècnica

- [Serveis i API](docs/serveis.md)
- [Models i adaptador](docs/models.md)
- [Formularis i validacions](docs/formularis.md)

Les captures de les comprovacions s'inclouen al document de resposta de l'EAC3.