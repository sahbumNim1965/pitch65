# Pitch65

Dein modernes Stadion-Logbuch, Sammelalbum & Wimpelraum für Deutschlands Profiligen (Saison 2026/27) – 100 % kostenlos als installierbare Web-App (PWA) für iPhone & Android.

## Funktionen (v1.0)
- **Home:** Saison-Hero-Karte **2026/27** (3 Liga-Ringe + Saison-km), darunter saisonunabhängige Gesamt-Werte (Stadien, Auswärts-km, Gesamt-km), Mini-Deutschlandkarte & letzte Besuche.
- **Gezeichnete Deutschland-Karte:** Minimalistische dunkle Vektorkarte (alle 16 Bundesländer + 5 Flüsse, komplett offline), Vereinsfarben-Pins, Heimat-Marker, Wunschlisten-Sterne & **3D-Miniatur der Avnet Arena (1. FC Magdeburg)**.
- **Einträge & Auswärtsfahrten:** Datum, Ergebnis, Gegner, Tags, Notizen und beliebig viele Fotos (bis 10 pro Besuch, lokal scharf optimiert auf 1600 px / 2048 px).
- **Sammelalbum:** Karten im Match-Attax-Look mit Stufen-Effekten (Vereinsedition → Glitzer I → Dual-Glitzer → Prisma) & einzigartiger **FCM-Signature-Glitzerkarte** (erst nach echtem Besuch freischaltbar), Pack-Opening-Animation, optionalem Gyroskop-Kipp-Effekt, Karten/Listen-Umschalter & PNG-Teilen (WhatsApp).
- **Wimpelraum:** 18 animierte Erfolgs-Wimpel mit Fortschrittsanzeige & PNG-Teilen.
- **Kilometer-Berechnung:** Wohnort lokal gespeichert, umschaltbar zwischen **Luftlinie** (100 % offline) und **kürzester Autostrecke** (kostenlos via OSRM, lokal gecached).
- **Backup & Export:** 1-Tipp Export/Import (mit oder ohne Fotos) für deine iPhone-*Dateien*-App.
- **Zukunftssicher:** Saubere Schichten-Trennung (`src/services/storageService.ts`), `schemaVersion`, vorbereitete Saison-Wechsel-Animation (z. B. 2026/27 → 2027/28) und App-Store-ready Architektur (Capacitor).

## Lokal starten
```bash
npm install
npm run dev
```

## Produktions-Build erstellen
```bash
npm run build
```

## Ordnerstruktur
- `src/data/` – Stadien (56 Vereine, Saison 2026/27), Saisons, Wimpel, Städte & Offline-Deutschlandkarte
- `src/services/` – Datenschicht (`storageService`), Distanz (`distanceService`), Fotokomprimierung, Teilen, Saisonwechsel
- `src/components/` – Wiederverwendbare UI-Komponenten (Karte, 3D-FCM-Stadion, Sammelkarte, Wimpel, Modals)
- `src/views/` – Hauptansichten (`HomeView`, `MapView`, `AlbumView`, `WimpelView`, `SettingsView`, `VisitsListView`)
