# Pokémon League

## Autor/a
Adan López Gil

## Descripció
Aplicació per gestionar equips, lligues i un mercat de fitxatges de Pokémon.

## Versions utilitzades
Node.js: 24.21.0 
npm: 11.19.0
Angular CLI: 22.2.1
Git: 2.56.0.windows.1

## Com crear i executar el projecte
Comanda de creació: `ng new ioc-angular-pokemon-league-adan-lopez --routing --style=scss --ssr=false --standalone --file-name-style-guide=2016 --skip-git --package-manager=npm`
Per executar el projecte: `ng serve` o `npm start`

## Estat de l'EAC1
Projecte base llest. Branques creades, estructura de carpetes preparada i interfície inicial personalitzada.

## Informació Tècnica (EAC2)
- **Branca de treball:** `ra2-components`
- **Versions:** Node.js 24.21.0, Angular CLI 22.2.1
- **Dades Mock:** 39 elements registrats (`pokemon.mock.ts`)
- **Comandes bàsiques:** 
  - Instal·lació: `npm install`
  - Execució: `ng serve`
- **Components creats:** 
  - `pokemon-list`: Contenidor principal, matriu i detall.
  - `pokemon-card`: Mostra un únic element.
  - `pokemon-badge`: Mostra l'etiqueta de categoria.
  - `pokemon-filter`: Formulari amb validacions de cerca.

## Informació Tècnica (EAC3)
- **Branca de treball:** `ra3-serveis`
- **URL de l'API simulada:** `http://localhost:3000/pokemons` (dades a `server/db.json`)
- **Comandes d'execució:**
  - Instal·lació: `npm install`
  - Arrencar API simulada (`json-server`): `npm run api`
  - Arrencar aplicació Angular: `ng serve` (o `npm start`)
  - Executar tests unitaris (Vitest): `npm test -- --watch=false`
  - Generar build de producció: `npm run build`
- **Serveis, Adaptadors i Interceptadors creats:**
  - `src/app/app.config.ts`: configuració de `API_CONFIG` i registre de `provideHttpClient(withInterceptors([apiInterceptor]))`.
  - `src/app/services/pokemon.service.ts`: gestió reactiva de l'estat (`pokemons$`, `loading$`, `error$`), cerca amb `switchMap`, filtratge post-adaptació, creació via `POST` i recuperació amb `reintentar()`.
  - `src/app/adapters/pokemon.adapter.ts`: normalització bidireccional entre `PokemonApiDTO` i `Pokemon`.
  - `src/app/interceptors/api.interceptor.ts`: injecció de capçaleres comunes (`Accept`, `X-Client-App`) i registre d'errors HTTP.
- **Formularis i Validadors creats:**
  - `src/app/components/pokemon-list/pokemon-list.component.ts`: formulari reactiu `cercaForm` (`terme` + `categoria`) amb flux unificat (`merge`, `debounceTime`, `distinctUntilChanged`) i historial persistent a `localStorage`.
  - `src/app/validators/pokemon-search.validators.ts`: validador síncron (`termeCercaSyncValidator`) i validador asíncron contra l'API (`termeExistentAsyncValidator`).
- **Documentació tècnica:**
  - `docs/models.md`
  - `docs/serveis.md`
  - `docs/formularis.md`

## Informació Tècnica (EAC4)
- **Branca de treball:** `ra4-navegacio`
- **Arquitectura de rutes i navegació (`src/app/app.routes.ts` i `app.component.*`):**
  - Configuració de l'encaminador *standalone* amb `provideRouter(routes, withPreloading(PreloadAllModules))` a `src/app/app.config.ts`.
  - Rutes principals: `/pokemons` (catàleg principal amb redirecció des de `''`), `/pokemons/:id` (fitxa de detall amb paràmetre dinàmic), `/login` (accés d'entrenador), `/gestio` (àrea privada) i ruta comodí `**` amb redirecció a `/pokemons`.
  - Navegació principal amb `RouterLink` / `RouterLinkActive` i fil d'Ariadna (*breadcrumbs*) reactiu basat en `NavigationEnd` i `Signals`.
  - Sincronització bidireccional de filtres (`?cerca=` i `?categoria=`) i pestanyes internes del detall (`?tab=resum|mercat|historial`) mitjançant `ActivatedRoute` i `Router.navigate()`.
- **Autenticació i protecció de rutes (*Functional Guards*):**
  - `src/app/services/auth.service.ts`: gestió de sessió d'entrenador mitjançant `Signals` (`usuariActual`, `estaAutenticat`) i persistència a `localStorage`.
  - `src/app/guards/auth.guard.ts`: *guard* funcional `CanActivateFn` que protegeix `/gestio` i redirigeix a `/login` conservant la ruta original a `returnUrl`.
  - `src/app/guards/unsaved-changes.guard.ts`: *guard* funcional `CanDeactivateFn` que demana confirmació abans d'abandonar el formulari d'alta de fitxatges amb dades pendents de desar.
- **Càrrega diferida (*Lazy Loading*) i optimització de rendiment:**
  - Càrrega sota demanda de rutes filles a `/gestio` (`loadChildren` amb `src/app/pages/gestio/gestio.routes.ts`) i de components independents a `/pokemons/:id` i `/login` (`loadComponent`), combinada amb precàrrega en segon pla (`PreloadAllModules`).
  - Detecció de canvis optimitzada amb `ChangeDetectionStrategy.OnPush` a `PokemonListComponent`, `PokemonCardComponent` i `PokemonDetail`.
  - Llista virtualitzada amb `@angular/cdk/scrolling` (`<cdk-virtual-scroll-viewport>` i `*cdkVirtualFor`) a `PokemonListComponent`.
  - Renderització diferida de seccions secundàries mitjançant `@defer (on viewport)` amb `@placeholder` i `@loading`.


## Mapa de carpetes del projecte
```text
src/app/
├── adapters/
│   └── pokemon.adapter.ts          # Adaptador DTO API <-> Model de domini
├── components/
│   ├── pokemon-card/               # Targeta individual d'un Pokémon (OnPush)
│   └── pokemon-list/               # Llistat virtualitzat, cercador reactiu, queryParams i @defer
├── guards/
│   ├── auth.guard.ts               # Guard CanActivateFn per protegir /gestio
│   └── unsaved-changes.guard.ts    # Guard CanDeactivateFn per avisar de canvis sense desar
├── interceptors/
│   └── api.interceptor.ts          # Interceptor HTTP per a peticions a l'API
├── models/
│   ├── pokemon-api.model.ts        # Interfície de resposta crua del servidor
│   └── pokemon.model.ts            # Model normalitzat de l'aplicació
├── pages/
│   ├── gestio/                     # Secció privada amb lazy loading (loadChildren)
│   │   ├── gestio.component.*      # Formulari d'alta de nous fitxatges (POST)
│   │   └── gestio.routes.ts        # Subrutes de la secció de gestió
│   ├── login/                      # Vista d'autenticació d'entrenador (loadComponent)
│   └── pokemon-detail/             # Vista de detall amb :id i pestanyes (loadComponent, OnPush)
├── services/
│   ├── auth.service.ts             # Gestió de sessió amb Signals i localStorage
│   └── pokemon.service.ts          # Comunicació HTTP reactiva (RxJS) amb l'API
├── validators/
│   └── pokemon-search.validators.ts # Validadors síncrons i asíncrons del cercador
├── app.component.*                 # Component arrel, barra de navegació i fil d'Ariadna
├── app.config.ts                   # Configuració standalone (Router, Preloading, HttpClient)
└── app.routes.ts                   # Mapa principal de rutes, guards i redireccions


## Enllaç del repositori
https://github.com/adanwest/ioc-angular-pokemon-league-adan-lopez