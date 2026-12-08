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

## Enllaç del repositori
https://github.com/adanwest/ioc-angular-pokemon-league-adan-lopez