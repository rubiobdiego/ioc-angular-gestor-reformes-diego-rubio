# Formularis reactius

Els formularis utilitzen ReactiveFormsModule i controls definits amb
FormBuilder.nonNullable.

## Formulari de cerca

Component: src/app/components/filtres-tasques/filtres-tasques.component.ts.

| Camp | Funció i validació |
| --- | --- |
| text | Obligatori i amb almenys 3 caràcters després de fer trim(). |
| categoria | Selector d'una categoria o de totes les categories. |

Els validadors es troben a src/app/validadors/cerca.validator.ts:

- longitudCercaValidator(): comprova el text buit i la longitud mínima.
- cercaExisteixValidator(): comprova si el text té coincidències al títol
  o a la descripció de les tasques rebudes de l'API.

El validador asíncron espera 400 ms abans de consultar TasquesService.
Si es modifica el text, Angular cancel·la la validació anterior.
Els errors senseResultats i apiNoDisponible permeten distingir una cerca
sense coincidències d'una consulta que ha fallat.

La validació asíncrona comprova el text. La categoria s'aplica al servei
quan s'envien els criteris de cerca.

estatFormulari utilitza toSignal amb statusChanges per actualitzar la
interfície quan acaba la validació asíncrona.

Els errors es mostren quan el camp està modificat (dirty) o marcat com
a visitat (touched). Aplicar filtres queda desactivat mentre el formulari
és invàlid o està pendent de validar.

aplicar() desa la cerca vàlida a l'historial i emet els criteris.
restablir() neteja els camps i emet l'esdeveniment per recuperar totes
les tasques.

Si falla la comprovació amb l'API, Tornar a comprovar permet repetir
la validació del text.

## Historial de cerques

Es mostra sota el formulari. Conserva les cinc últimes cerques vàlides,
evita duplicats consecutius i es recupera des de localStorage en tornar
a obrir l'aplicació.

La clau utilitzada és gestor-reformes.historial-cerques.
El servei protegeix la lectura i l'escriptura amb try/catch.

En prémer una entrada, recuperar() col·loca el text i la categoria al
formulari i inicia la validació. Després cal prémer Aplicar filtres.

## Formulari de creació

Component: src/app/components/formulari-nova-tasca/formulari-nova-tasca.component.ts.

| Camp | Validació |
| --- | --- |
| nom | Obligatori i ha de contenir text, no només espais. |
| descripcio | Opcional, màxim 500 caràcters. |
| categoria | Obligatòria. |
| data_prevista | Obligatòria. |
| hores_estimades | Obligatori, valor igual o superior a zero. |

Les tasques noves es creen amb estat pendent i destacada igual a false.
L'API assigna l'identificador.

guardar() envia les dades amb TasquesService.crearTasca().
Mentre es desa, el formulari queda desactivat.
En acabar, es mostra la confirmació o l'error corresponent.

## Accessibilitat i adaptació

Els camps tenen etiquetes label associades amb for i id.
Les comprovacions i confirmacions utilitzen role="status".
Els errors utilitzen role="alert", i els elements interactius tenen
focus visible.

Els camps i botons s'ajusten amb Flexbox o Grid a l'amplada disponible.