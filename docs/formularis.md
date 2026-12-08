# Documentació de Formularis Reactius i Validacions (`docs/formularis.md`)

## 1. Estructura del Formulari (`PokemonListComponent`)
El cercador i filtre principal està implementat amb `ReactiveFormsModule` mitjançant un `FormGroup` tipat (`cercaForm`) a `src/app/components/pokemon-list/pokemon-list.component.ts`:
- **`terme` (`FormControl<string>`):** camp de text no nul·lable amb validadors síncrons i asíncrons.
- **`categoria` (`FormControl<string>`):** selector desplegable no nul·lable inicialitzat a `'Totes'`.

## 2. Validadors Personalitzats (`src/app/validators/pokemon-search.validators.ts`)
- **Validador Síncron (`termeCercaSyncValidator`):**
  - Permet el camp buit (`''`) per mostrar tots els resultats.
  - Si s'introdueix text, exigeix un mínim de 2 caràcters útils sense espais (`minLengthTrimmed`).
  - Rebutja caràcters especials no permesos mitjançant expressió regular (`caractersInvalids`), admetent només lletres (inclosos accents i `ç`/`ñ`), números, espais i guions.
- **Validador Asíncron (`termeExistentAsyncValidator`):**
  - Consulta `pokemonService.comprovarExistenciaTerme(terme)` contra l'API (`GET /pokemons`) per verificar si existeix almenys un Pokémon coincident.
  - Si no hi ha coincidències, marca l'error `termeNoTrobat` i informa l'usuari en temps real mentre la petició es troba en estat `PENDING`.
  - Davant errors de xarxa (`catchError`), retorna `of(true)` per no bloquejar el camp.

## 3. Flux Reactiu Unificat i Persistència d'Historial
- **Subscripció única al `ngOnInit()`:** combina `this.cercaForm.statusChanges` i `this.cercaForm.controls.categoria.valueChanges` amb `merge`, aplica `debounceTime(300)`, filtra per `this.cercaForm.valid` i evita cerques duplicades amb `distinctUntilChanged` i `ultimaCercaExecutada`.
- **Historial a `localStorage`:** les cerques vàlides actives es desen sota la clau `pokemon_league_historial_cerques_v1` (màxim 8 elements sense duplicats consecutius). Totes les operacions de lectura, escriptura i esborrat estan protegides amb blocs `try/catch`.