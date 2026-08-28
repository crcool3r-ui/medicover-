# Dziennik Aktywności — backend (API)

Prosty serwer REST API pod aplikację Android. Jeden użytkownik, brak logowania —
dostęp chroniony jednym stałym kluczem API wysyłanym w nagłówku `x-api-key`.

## Wdrożenie na Railway (darmowe, z trwałymi danymi)

1. Załóż konto na [railway.app](https://railway.app) (logowanie przez GitHub).
2. Wrzuć zawartość tego folderu (`backend/`) do nowego repozytorium na GitHubie.
3. W Railway: **New Project → Deploy from GitHub repo** i wybierz to repozytorium.
4. Railway wykryje `Dockerfile` i sam zbuduje obraz.
5. **Dodaj trwały dysk (ważne!)** — bez tego dane znikną przy każdym restarcie:
   - w projekcie kliknij zakładkę **Volumes → New Volume**
   - Mount path: `/data`
   - rozmiar: 1 GB w zupełności wystarczy
6. **Zmienne środowiskowe** (zakładka *Variables*):
   - `API_KEY` = dowolny długi losowy ciąg znaków (np. wygenerowany hasłem 32 znaki) — ten sam klucz wpiszesz później w aplikacji Android
   - `DB_PATH` = `/data/data.sqlite`
7. Po wdrożeniu Railway nada publiczny adres, np. `https://twoj-projekt.up.railway.app`
   (zakładka *Settings → Networking → Generate Domain`, jeśli nie ma go automatycznie).
8. Sprawdź, czy działa: otwórz w przeglądarce `https://twoj-projekt.up.railway.app/health`
   — powinno zwrócić `{"ok":true}`.

Adres URL + wartość `API_KEY` wpisujesz potem w aplikacji Android (plik `local.properties`,
patrz README w folderze `android/`).

## Uruchomienie lokalnie (do testów)

```bash
cp .env.example .env
# edytuj .env i ustaw własny API_KEY
npm install
npm start
```

Serwer wystartuje na `http://localhost:3000`.

## Endpointy

Wszystkie (poza `/health`) wymagają nagłówka `x-api-key: <API_KEY>`.

| Metoda | Ścieżka              | Opis                                   |
|--------|-----------------------|-----------------------------------------|
| GET    | `/api/entries`         | wszystkie wpisy: `{ "2026-09-01": {type, venue, note} }` |
| GET    | `/api/entries/:date`   | pojedynczy wpis (`date` = `YYYY-MM-DD`) |
| PUT    | `/api/entries/:date`   | dodaje/nadpisuje wpis, body: `{type, venue, note}` |
| DELETE | `/api/entries/:date`   | usuwa wpis                              |

## Alternatywa: Render

Render działa podobnie, ale trwały dysk (*Persistent Disk*) jest dostępny tylko
na płatnych planach. Jeśli zależy Ci na 100% darmowej opcji z trwałymi danymi —
Railway (powyżej) jest prostsze.
