# Taste - Music Service

Serwis do zarządzania i odkrywania muzyki. Aplikacja pozwala na przeglądanie listy utworów, filtrowanie po kategoriach, wyszukiwanie oraz spersonalizowane rekomendacje na podstawie historii odtworzeń.

## Funkcjonalności

- **Home** - Lista wszystkich piosenek z możliwością filtrowania po kategoriach
- **Search** - Zaawansowane wyszukiwanie po nazwie i kategorii
- **Discover** - Spersonalizowane rekomendacje oparte o najczęściej słuchane kategorie
- **Green Audio Player** - Elegancki odtwarzacz muzyki z wizsualizacją paska postępu
- **Responsywny design** - Nowoczesna, ciemna estetyka z czerwonymi akcentami

## Technologia

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: json-server (REST API)
- **Audio player**: green-audio-player
- **Czcionki**: Google Fonts (Oswald, Nunito Sans)

## Lokalny development

### Instalacja zależności
```bash
npm install
```

### Uruchamianie w trybie development

Terminal 1 - API server:
```bash
npm run server
```

Terminal 2 - Frontend (http-server):
```bash
npx http-server . -p 3000
```

Frontend będzie dostępny na: http://localhost:3000
API będzie dostępne na: http://localhost:3131/songs

## Publikacja na Replit

Projekt jest przygotowany do publikacji na Replit. Wystarczy:

1. Skopiować zawartość projektu do Replit
2. Zainstalować zależności: `npm install`
3. Ustawić komendę startową: `npm start` (automatycznie uruchomi server.mjs)

## Struktura projektu

```
project-ind--02/
├── index.html          # Główna strona
├── app.js              # Logika aplikacji
├── style.css           # Style UI
├── server.mjs          # Serwer (json-server + static files)
├── app.json            # Baza danych piosenek
├── package.json        # Dependencje
├── songs/              # Pliki mp3
└── images/             # Zdjęcia
```

## Autor

Projekt indywidualny - Kodilla

---

**Link do opublikowanej aplikacji**: (wklej link do Replit po publikacji)
