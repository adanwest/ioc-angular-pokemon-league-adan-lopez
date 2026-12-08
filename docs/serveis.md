# Documentació de Serveis i Comunicació HTTP (`docs/serveis.md`)

## 1. Configuració d'Endpoints i Interceptor (`src/app/app.config.ts`)
- **URL Base i Endpoints:** definits a la constant `API_CONFIG` dins de `src/app/app.config.ts` (`baseUrl: 'http://localhost:3000'`, endpoint `http://localhost:3000/pokemons`).
- **HTTP Client i Interceptor Funcional:** configurats mitjançant `provideHttpClient(withInterceptors([apiInterceptor]))`.
- **`apiInterceptor` (`src/app/interceptors/api.interceptor.ts`):** interceptor funcional (`HttpInterceptorFn`) que clona cada petició sortint per afegir les capçaleres `Accept: application/json` i `X-Client-App: PokemonLeague-EAC3-Angular`, i centralitza el registre d'errors HTTP amb `catchError`.

## 2. Separació DTO / Model i Adaptador
- **`PokemonApiDTO` (`src/app/models/pokemon-api.model.ts`):** contracte extern que reflecteix l'estructura de `server/db.json` (`id` en text, `name`, `description`, `category`, `signed_at`, `region`, `market_price`, `is_legendary`).
- **`Pokemon` (`src/app/models/pokemon.model.ts`):** model intern normalitzat de domini (`nom`, `descripcio`, `categoria`, `dataFitxatge: Date`, `regio`, `preuMercat: number`, `esLlegendari: boolean`).
- **`PokemonAdapter` (`src/app/adapters/pokemon.adapter.ts`):**
  - `fromApi()` / `fromApiList()`: neteja espais (`trim()`), normalitza la categoria amb majúscula inicial (`"FOC"` → `"Foc"`), converteix imports a número i dates a instàncies `Date`, i aplica valors per defecte segurs davant camps absents.
  - `toApi()`: transforma un objecte `Pokemon` al format esperat per l'API en operacions `POST`.

## 3. Servei Reactiu `PokemonService` (`src/app/services/pokemon.service.ts`)
Gestiona l'estat de dades mitjançant tres `BehaviorSubject` exposats com a `Observable` de només lectura:
- **`pokemons$` (`BehaviorSubject<Pokemon[]>`):** llista actual de Pokémon filtrats i adaptats.
- **`loading$` (`BehaviorSubject<boolean>`):** indica si hi ha una petició HTTP en curs.
- **`error$` (`BehaviorSubject<string | null>`):** emmagatzema el missatge d'error amigable per mostrar al banner d'alerta.

### Flux de Cerca, Filtratge i Reintent
- **Operadors RxJS utilitzats al servei:** `tap`, `switchMap`, `delay`, `map`, `catchError` i `finalize`.
- **`cercar(terme, categoria)`:** emet nous criteris a `searchTriggerSubject`. Mitjançant `switchMap`, cancel·la qualsevol petició anterior pendent abans d'executar la nova consulta `GET`.
- **Filtratge post-adaptació:** les dades de l'API es transformen primer amb `PokemonAdapter.fromApiList(dtos)` i es filtren després en memòria per `categoria` (insensible a majúscules/minúscules) i `terme`, garantint que registres sense normalitzar al JSON (`"FOC"`, `"elèctric"`, `"planta"`) no quedin exclosos.
- **`reintentar()`:** conserva `ultimsCriteris` en memòria i torna a disparar `searchTriggerSubject.next({ ...this.ultimsCriteris })` per repetir exactament l'última consulta fallida.
- **`crearPokemon(nouPokemon)`:** envia una petició `POST` a `http://localhost:3000/pokemons`, adapta la resposta i l'afegeix directament a `pokemonsSubject`.