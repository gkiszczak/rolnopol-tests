# Rolnopol – framework testów automatycznych (Playwright + TypeScript)

Framework testów automatycznych dla aplikacji [Rolnopol](https://github.com/jaktestowac/rolnopol) –
testy **API**, **UI (E2E)** oraz **integracyjne frontendu na mockach**, w jednym projekcie Playwright.

```
npm ci && npx playwright install chromium && npm test   # aplikacja musi już działać pod BASE_URL
```

---

## Spis treści

- [Szybki start](#szybki-start)
- [Technologie i decyzje architektoniczne](#technologie-i-decyzje-architektoniczne)
- [Struktura projektu](#struktura-projektu)
- [Zaimplementowane scenariusze](#zaimplementowane-scenariusze)
- [Konfiguracja środowisk](#konfiguracja-środowisk)
- [Dane testowe](#dane-testowe)
- [Raportowanie](#raportowanie)
- [CI](#ci)
- [Znalezione defekty aplikacji](#znalezione-defekty-aplikacji)
- [Założenia i ograniczenia](#założenia-i-ograniczenia)

---

## Szybki start

Wymagania: **Node.js 22+** oraz **działająca instancja Rolnopola** (domyślnie `http://localhost:3000`).
To repozytorium zawiera wyłącznie testy – przygotowanie środowiska testowego jest osobnym, ręcznym krokiem.

### 1. Środowisko testowe (osobno, poza tym repozytorium)

```bash
git clone https://github.com/jaktestowac/rolnopol.git
cd rolnopol
npm ci
NODE_ENV=test npm start          # PowerShell: $env:NODE_ENV="test"; npm start
```

> `NODE_ENV=test` przywraca bazową bazę danych przy starcie i wyłącza limit 100 zapytań / 30 s na IP –
> bez tego przy równoległym przebiegu część wywołań dostanie `429`.

### 2. Testy

```bash
npm ci                                # zależności frameworka
npx playwright install chromium       # przeglądarka
npm test                              # wszystkie testy na aplikacji spod BASE_URL
```

Jeśli aplikacja nie odpowiada pod `BASE_URL`, przebieg kończy się od razu czytelnym błędem (healthcheck w
`global-setup.ts`). Inny adres: `BASE_URL=http://host:port npm test` lub plik `.env` (patrz niżej).

### Skrypty

| Skrypt                                         | Opis                                                           |
| ---------------------------------------------- | -------------------------------------------------------------- |
| `npm test`                                     | wszystkie testy (równolegle)                                   |
| `npm run test:api` / `test:ui` / `test:mocked` | jeden typ testów (projekt Playwright)                          |
| `npm run test:smoke`                           | tylko testy z tagiem `@smoke`                                  |
| `npm run test:headed` / `test:debug`           | UI z widoczną przeglądarką / tryb debug                        |
| `npm run test:ci`                              | tak jak w CI (retries, blob report, `TEST_ENV=ci`)             |
| `npm run report`                               | otwiera raport HTML z ostatniego przebiegu                     |
| `npm run check`                                | typecheck + ESLint + Prettier (to samo, co job „quality” w CI) |
| `npm run lint:fix` / `npm run format`          | automatyczne poprawki                                          |

Filtrowanie po tagach: `npx playwright test --grep @fields`, `--grep-invert @mock` itd.

---

## Technologie i decyzje architektoniczne

| Narzędzie                                                                     | Po co                                                                                          |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Playwright Test** + TypeScript                                              | jeden runner dla UI, API i mocków; fixtures, równoległość, trace, sharding                     |
| **zod**                                                                       | walidacja kontraktu odpowiedzi API oraz walidacja konfiguracji środowiska                      |
| **@faker-js/faker**                                                           | generowanie unikalnych, realistycznych danych testowych                                        |
| **dotenv**                                                                    | pliki konfiguracyjne per środowisko                                                            |
| **ESLint** (typescript-eslint strict-type-checked + eslint-plugin-playwright) | analiza statyczna, m.in. wykrywanie nie-awaitowanych promise’ów, `test.only`, `waitForTimeout` |
| **Prettier**                                                                  | jednolite formatowanie                                                                         |
| **GitHub Actions**                                                            | CI: quality gate → testy w 2 shardach → scalony raport                                         |

### Najważniejsze decyzje

1. **Warstwy.** Testy (`tests/`) opisują _scenariusz biznesowy_; jak rozmawiać z aplikacją wiedzą
   warstwy w `src/`: klienci API, Page Objecty, mocki, fabryki danych, konfiguracja. Test nie zawiera
   selektorów ani URL-i endpointów.
2. **Fixtures zamiast `beforeEach`/dziedziczenia.** Wszystko, czego test potrzebuje, deklaruje w
   argumentach (`async ({ registeredUser, farmPage }) => …`). Fixtures są komponowane warstwowo
   (`api.fixture` → `pages.fixture` → `index`), tworzone leniwie i same po sobie sprzątają.
3. **Setup przez API, weryfikacja przez UI.** Testy UI nie klikają rejestracji, jeśli nie ona jest
   testowana – fixture `loggedInUser` tworzy konto przez API i wstrzykuje sesję (ciasteczka) do przeglądarki.
   Szybciej i stabilniej. Pełny flow rejestracja → logowanie przez formularze ma osobny test.
4. **Izolacja danych = równoległość.** Każdy test tworzy własnego, unikalnego użytkownika i usuwa go po
   sobie, więc testy nie współdzielą stanu i działają równolegle (`fullyParallel`) i wielokrotnie na tej
   samej bazie. Asercje dotyczą „swoich” rekordów, a nie globalnych liczników.
5. **Kontrakt API jako schemat.** Odpowiedzi są parsowane schematami zod (`response.parse(schema)`) – test
   dostaje typowane dane, a złamanie kontraktu daje czytelną listę różnic.
6. **Mocki tylko tego, co testujemy.** `ApiMock` podmienia pojedynczy endpoint (`page.route`), reszta
   strony działa na prawdziwym backendzie. Odpowiedzi mocków budowane są tym samym „envelope” co prawdziwe API.
7. **Bez sztywnych sleepów.** Czekanie wyłącznie na warunki: web-first assertions, `toPass`,
   gotowość aplikacji (`App.isInitialized`). Reguła ESLint blokuje `waitForTimeout`.
8. **Lokatory widziane oczami użytkownika** (zgodnie z [best practices Playwright](https://playwright.dev/docs/best-practices)):
   najpierw `getByRole` / `getByLabel` / `getByTitle`, potem `data-testid` (kontenery bez semantyki), a `id`/klasy
   tylko tam, gdzie aplikacja nie daje nic lepszego (liczniki w nagłówku farmy) –
   każde takie miejsce ma komentarz z powodem.
9. **Komponenty dostają `root: Locator`**, a nie `Page` – wszystkie ich lokatory są zawężone do własnego
   fragmentu strony, więc ten sam komponent można użyć na innej stronie lub w kilku miejscach naraz.
10. **Oczekiwane komunikaty w jednym miejscu** (`src/data/static/messages.ts`) – zmiana treści w aplikacji to
    jedna zmiana w frameworku, a nie w każdym teście.
11. **Limity czasu akcji** (`actionTimeout` 10 s, `navigationTimeout` 15 s) – zawieszone kliknięcie kończy się
    szybko i precyzyjnym błędem, zamiast zużyć cały limit testu.

---

## Struktura projektu

```
.
├── .github/workflows/playwright.yml   # CI: quality → testy (2 shardy) → scalony raport
├── env/
│   ├── .env.local                     # konfiguracja środowiska "local"
│   └── .env.ci                        # konfiguracja środowiska "ci"
├── src/
│   ├── config/
│   │   ├── env.ts                     # ładowanie + walidacja konfiguracji (zod)
│   │   └── global-setup.ts            # fail-fast: czy aplikacja żyje
│   ├── api/
│   │   ├── base.client.ts             # wspólna logika HTTP (prefix, Bearer token)
│   │   ├── api-response.ts            # odczyt odpowiedzi + walidacja schematem
│   │   ├── rolnopol-api.ts            # fasada: api.auth / api.users / api.fields, api.as(token)
│   │   ├── clients/                   # klient per obszar API
│   │   └── schemas/                   # kontrakty (zod) + typy
│   ├── pages/
│   │   ├── base.page.ts               # open(), waitForAppReady(), toast
│   │   ├── *.page.ts                  # Page Objecty
│   │   └── components/                # komponenty z root Locator (toast, sekcja pól, modal)
│   ├── data/
│   │   ├── factories/                 # buildUser(), buildNewField(), buildField()
│   │   └── static/                    # oczekiwane komunikaty aplikacji
│   ├── mocks/                         # ApiMock + budowanie odpowiedzi w formacie API
│   └── fixtures/                      # api.fixture → pages.fixture → index (test, expect)
├── tests/
│   ├── api/                           # projekt "api" (bez przeglądarki)
│   ├── ui/                            # projekt "ui-chromium" (E2E na prawdziwym backendzie)
│   └── mocked/                        # projekt "mocked-chromium" (frontend + zamockowane API)
├── playwright.config.ts
├── eslint.config.mjs · .prettierrc.json · tsconfig.json
```

Importy przez aliasy (`@api/*`, `@pages/*`, `@fixtures/*`…) zdefiniowane w `tsconfig.json`.

Rozszerzanie: nowy obszar aplikacji = klient w `src/api/clients` + schemat + (opcjonalnie) Page Object
i rejestracja w fixture. Testy nie wymagają zmian w istniejącym kodzie.

---

## Zaimplementowane scenariusze

5 testów w 5 plikach (3 typy) – zgodnie z zadaniem zestaw jest celowo mały i pokazuje po jednym kluczowym
scenariuszu na obszar; framework jest przygotowany do dokładania kolejnych.

| Typ      | Plik                               | Scenariusz                                                                                                                  |
| -------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **API**  | `tests/api/auth.api.spec.ts`       | rejestracja → logowanie → profil (kontrakt zod, brak hasła w odpowiedzi)                                                    |
| **API**  | `tests/api/fields.api.spec.ts`     | cykl życia pola: create → list → delete                                                                                     |
| **UI**   | `tests/ui/auth.ui.spec.ts`         | rejestracja → przekierowanie → logowanie → profil z danymi z rejestracji                                                    |
| **UI**   | `tests/ui/farm.ui.spec.ts`         | dodanie pola przez modal → widoczne na liście, zapisane w backendzie (weryfikacja przez API), statystyki zgodne z backendem |
| **Mock** | `tests/mocked/farm.mocked.spec.ts` | zamockowane `GET /fields` → renderowanie listy pól i sumowanie powierzchni                                                  |

Tagi: `@api`, `@ui`, `@mock`, `@auth`, `@fields`, `@smoke`.

---

## Konfiguracja środowisk

Zmienna `TEST_ENV` wybiera plik `env/.env.<TEST_ENV>` (domyślnie `local`). Priorytet wartości:

1. prawdziwe zmienne środowiskowe (np. sekrety CI, `BASE_URL=... npm test`),
2. `.env` w katalogu głównym (prywatny, w `.gitignore`, wzór w `.env.example`),
3. `env/.env.<TEST_ENV>`.

| Zmienna      | Opis                                        |
| ------------ | ------------------------------------------- |
| `BASE_URL`   | adres aplikacji                             |
| `API_PREFIX` | prefiks REST API (`/api/v1`)                |
| `CI`         | tryb CI: retries, `forbidOnly`, blob report |

Konfiguracja jest walidowana przy starcie (zod) – literówka w URL-u kończy przebieg czytelnym błędem
zamiast setek timeoutów. Nowe środowisko (np. `staging`) = nowy plik `env/.env.staging` i `TEST_ENV=staging`.

---

## Dane testowe

- **Fabryki** (`src/data/factories`) – `buildUser()`, `buildNewField()`, `buildField()`: poprawne, unikalne dane
  (UUID w e-mailu), z możliwością nadpisania pojedynczych pól: `buildUser({ email })`.
- **Dane statyczne** (`src/data/static`) – oczekiwane komunikaty aplikacji (`messages.ts`).
- **Cykl życia** – fixture `createUser` / `registeredUser` / `newUser` rejestruje konta i **usuwa je po teście**
  (wraz z ich danymi – kaskada po stronie aplikacji). Usuwanie loguje się ponownie, bo aplikacja trzyma jedną
  aktywną sesję na użytkownika.
- **Baza** – testy nie zależą od danych demo ani od stanu bazy, więc działają też na „zabrudzonej” bazie
  i mogą być uruchamiane wielokrotnie na tej samej instancji.

---

## Raportowanie

- lokalnie: `list` w konsoli + **HTML** (`playwright-report/`, `npm run report`) + **JUnit** (`test-results/junit.xml`),
- dla nieudanych testów: **trace**, zrzut ekranu i wideo (`retain-on-failure`) – `npx playwright show-trace <trace.zip>`,
- kroki `test.step` widoczne w raporcie,
- w CI: adnotacje błędów bezpośrednio w PR (reporter `github`), blob reporty z shardów scalane do jednego HTML + JUnit (artefakt `playwright-report`).

---

## CI

`.github/workflows/playwright.yml` (push na `main`, PR, ręcznie):

1. **Static analysis** – `typecheck`, `lint`, `format:check`,
2. **Tests** – macierz 2 shardów (równolegle na osobnych maszynach) na środowisku testowym spod zmiennej
   repozytorium `BASE_URL` (_Settings → Secrets and variables → Actions → Variables_),
3. **Merge reports** – jeden raport HTML + JUnit jako artefakt.

Środowisko testowe jest przygotowywane osobno – workflow go nie stawia. Dopóki zmienna `BASE_URL` nie jest
ustawiona, CI wykonuje tylko analizę statyczną, a joby testów są pomijane.

---

## Znalezione defekty aplikacji

Rolnopol celowo zawiera błędy. Podczas budowy testów znalazłem m.in.:

| #   | Obszar                           | Opis                                                                                                                                                                                                                                                                 | Jak obsłużone w testach                                                                                       |
| --- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | Usuwanie konta / ID użytkowników | ID nowego użytkownika = `max(id) + 1`, a usunięcie konta najpierw kasuje użytkownika, dopiero potem kaskadowo jego pola. Konto zarejestrowane w tym oknie **dostaje to samo ID i widzi pola usuniętego użytkownika** (wyciek danych). Wykryte przez test równoległy. | asercje na „własne” rekordy zamiast na liczności; opis tutaj (race condition – brak deterministycznego testu) |
| 2   | Logowanie (frontend)             | Formularz kliknięty przed zakończeniem inicjalizacji JS wysyła się natywnie metodą GET – **e-mail i hasło lądują w URL** (historia, logi serwera).                                                                                                                   | `BasePage.waitForAppReady()`                                                                                  |
| 3   | Lista pól (frontend)             | `500` z `GET /fields` jest pokazywany jako „No fields found.” – błąd wygląda jak pusta farma, bez komunikatu.                                                                                                                                                        | opisane; zachowanie niestabilne czasowo, więc bez testu                                                       |
| 4   | Statystyki farmy                 | Liczniki w nagłówku liczone raz, 2 s po załadowaniu strony – nie odświeżają się po dodaniu pola.                                                                                                                                                                     | test weryfikuje statystyki po przeładowaniu                                                                   |
| 5   | `POST /fields`                   | Brak walidacji po stronie serwera – `{}` daje `201`.                                                                                                                                                                                                                 | opisane                                                                                                       |
| 6   | Sesje / JWT                      | Token zależy tylko od `userId` i `iat` w sekundach – dwa logowania w tej samej sekundzie dają identyczny token, więc „unieważnienie poprzedniej sesji” nie zachodzi.                                                                                                 | opisane                                                                                                       |
| 7   | Logowanie – błąd 5xx             | Komunikat błędu pokazuje się dwukrotnie.                                                                                                                                                                                                                             | opisane                                                                                                       |
| 8   | `DELETE /fields/:id`             | Usunięcie nieistniejącego pola zwraca `200`.                                                                                                                                                                                                                         | odnotowane                                                                                                    |

---

## Założenia i ograniczenia

- Framework nie uruchamia ani nie konfiguruje aplikacji – zakłada działającą instancję pod `BASE_URL`,
  uruchomioną z `NODE_ENV=test` (testy sprawdzone na commicie `224c68d` repozytorium rolnopol).
- Zakres celowo skupiony na kluczowych ścieżkach (konto, logowanie, pola uprawne) – aplikacja ma kilkadziesiąt
  modułów; framework jest przygotowany do dokładania kolejnych.
- UI testowane w Chromium; dodanie Firefox/WebKit to kolejne wpisy w `projects` w `playwright.config.ts`.
- Na stronie „Staff & Fields” ikony Font Awesome trafiają do nazw dostępności (np. nagłówek „ Fields”,
  przycisk usuwania bez tekstu), dlatego `FarmPage` dopasowuje nagłówki wyrażeniem regularnym, a przycisk usuwania
  po `title`. Liczniki w nagłówku nie mają semantyki ARIA – tam zostały klasy.
- Strona farmy nie wystawia sygnału „gotowe” po podpięciu handlerów modala – `FarmPage.openAddFieldModal()`
  ponawia kliknięcie (`toPass`) do skutku, zamiast czekać stały czas.
- Fixture `loggedInUser` odtwarza ciasteczka, które frontend ustawia po zalogowaniu (`AuthService._setSession`);
  zmiana mechanizmu sesji w aplikacji wymaga aktualizacji tego jednego miejsca.
