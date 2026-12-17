# Rosemary App

Mobile App (iOS, Android, Web) für den Shop [rosemaryshop.de](https://rosemaryshop.de), gebaut mit Expo / React Native.

Die App zeigt Kategorien, Produkte, Größen/Varianten und Preise **live aus dem WooCommerce-Shop** (öffentliche Store API, kein API-Schlüssel nötig). Der Warenkorb liegt in der App; bezahlt wird über die echte Shop-Kasse, damit Zahlung, Versand und Rechtstexte unverändert aus WooCommerce kommen.

## Funktionen
- Startseite mit Kategorien und neuen Produkten
- Kategorieansicht mit Nachladen beim Scrollen
- Suche
- Produktseite mit Größenauswahl, Menge und Beschreibung
- Warenkorb (bleibt gespeichert)
- Kasse: legt die Artikel im Shop-Warenkorb an und öffnet die WooCommerce-Kasse in der App

## Entwickeln
```bash
npm install
npx expo start          # App in Expo Go / Simulator
npm run web             # Browser
npm run typecheck
```

## Shop ändern
Shop-URL, Name und Sprache stehen in `app.json` unter `expo.extra`. Farben in `src/lib/config.ts`.

## Staging (Web-Version)
```bash
./deploy/deploy-staging.sh root@84.46.252.198 8080
```
Braucht SSH-Zugang zum Server und Docker auf dem Server. Alternativ: `docker build -t rosemary-app . && docker run -p 8080:80 rosemary-app`.

Hinweis: In der Web-Version öffnet „Zur Kasse“ den Shop in einem neuen Tab. Die eingebettete Kasse gibt es nur in der iOS-/Android-App.

## App-Stores
Builds über EAS: `npx eas-cli@latest build -p android` bzw. `-p ios` (Expo-Konto, Apple Developer und Google Play Konto nötig).
