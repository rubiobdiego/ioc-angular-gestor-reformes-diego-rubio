# Serveis i API

## API local

- Fitxer JSON: tools/api/tasques.json
- URL base: http://localhost:4301
- Endpoint: /tasques
- Configuració de la URL: src/environments/environment.ts
- Arrencada: npm run api
- Versió de json-server: 0.17.4

L'API permet llegir les tasques amb GET i crear-ne de noves amb POST.
json-server assigna l'identificador i desa les tasques noves al fitxer JSON.

## TasquesService

Fitxer: src/app/services/tasques.service.ts.

Aquest servei injecta HttpClient. Els components deleguen les peticions al
servei i no construeixen URLs ni fan peticions HTTP directes.

| Mètode | Funció |
| --- | --- |
| obtenirTasquesApi() | Fa GET a /tasques i retorna TascaApi[]. |
| obtenirTasques() | Aplica adaptarTascaApi() i retorna Tasca[]. |
| cercar(criteris) | Guarda els criteris i inicia una consulta. |
| carregarTot() | Consulta totes les tasques amb els filtres buits. |
| reintentar() | Repeteix la consulta amb els últims criteris. |
| crearTasca(novaTasca) | Fa POST a /tasques, adapta la resposta i recarrega la consulta. |

## Flux de cerca i estats

El Subject consultes rep els criteris de cerca. switchMap inicia un GET
i cancel·la la petició anterior si arriba una consulta nova.

Després de rebre les dades, el servei les adapta i aplica el filtre de text
sobre el títol i la descripció, combinat amb la categoria seleccionada.
El text es compara sense distingir majúscules i minúscules.

El signal estat exposa la fase, les tasques visibles, el total i l'error:

- inicial: encara no s'ha iniciat la consulta.
- carregant: s'està esperant la resposta.
- exit: les dades estan disponibles.
- error: la consulta ha fallat.

startWith publica l'estat de càrrega. catchError gestiona l'error dins
de cada consulta perquè es pugui tornar a consultar després d'una fallada.

El component principal llegeix aquest estat per mostrar la càrrega,
el llistat, el comptador o el banner d'error.

## Reintent

ultimaConsulta conserva el text i la categoria de l'última cerca aplicada.

El botó Reintentar crida reintentar(), que torna a enviar aquests criteris
al flux consultes. Es fa una nova petició HTTP.

## Creació amb POST

crearTasca() rep les dades de la tasca sense identificador.
El formulari s'hi subscriu per enviar el POST.

guardant indica que hi ha un guardat en curs. errorGuardat exposa un
possible error. finalize finalitza l'estat de guardat tant si hi ha èxit
com si hi ha error.

La resposta es transforma amb adaptarTascaApi(). Si la creació té èxit,
es recarrega l'última consulta. La tasca nova apareix al llistat quan
coincideix amb els filtres aplicats.

## Validació de la cerca

El validador asíncron reutilitza obtenirTasques() per comprovar si hi ha
coincidències. Aquesta consulta no modifica ultimaConsulta ni el llistat
que ja estava aplicat.

## HistorialCerquesService

Fitxer: src/app/services/historial-cerques.service.ts.

Conserva les cinc últimes cerques vàlides amb el text i la categoria.
Evita afegir dues cerques consecutives iguals.

La clau de localStorage és gestor-reformes.historial-cerques.
llegir() protegeix la lectura i JSON.parse amb try/catch.
afegir() protegeix l'escriptura amb try/catch.

Si falla localStorage, l'historial disponible es manté en memòria i
errorPersistencia permet mostrar un avís a la interfície.