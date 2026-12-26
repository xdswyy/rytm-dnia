# Rytm dnia

Planer dnia jako aplikacja webowa (PWA): jedzenie i kalorie, woda, kroki, sen, trening i postępy. Działa offline. Dane użytkownika są zapisywane tylko na jego urządzeniu.

## Instalacja na iPhonie

Otwórz adres aplikacji w Safari, wybierz Udostępnij, a potem „Do ekranu początkowego”.

## Struktura

- `index.html`, `app.css`: układ i wygląd
- `js/`: kod aplikacji podzielony na obszary, ładowany w kolejności numerów
- `sw.js`: działanie offline. Po każdej zmianie plików podnieś numer wersji w stałej `C`, inaczej telefony nie pobiorą nowej wersji
- `vendor/`: skaner kodów ZXing i licencje

Nie ma etapu budowania. Do uruchomienia lokalnie wystarczy `python3 -m http.server`.

Dane produktów: [Open Food Facts](https://world.openfoodfacts.org), licencja ODbL.
