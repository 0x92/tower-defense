# Tower Defense Stack 3

Browserbasiertes Tower-Defense-Spiel (HTML/CSS/JS) mit `Nginx` als Webserver/Reverse-Proxy, `Nakama` fuer Login + Leaderboards und `PostgreSQL` als Persistenz.

## Features

- Browser-Spiel auf `http://localhost:1400`
- Spielerprofil mit Name, Modus (`casual` / `ranked`) und Kartenwahl
- 3 Karten: `Classic Route`, `Zigzag Canyon`, `Crossroads`
- 12 Gebaeudetypen inkl. Support- und Income-Tuerme
- Tech-Tree mit Freischaltungen (Tier/Wave/Abhaengigkeiten)
- Upgrade-System inkl. Spezialisierungen (Power/Swift)
- Zielmodus-Umschaltung pro Turm (z. B. First/Last/Strong/Fast)
- Gegnerklassen inkl. Boss-Wellen und Splitter-Gegnern
- Aktive Faehigkeiten: `Meteoriten-Schwarm`, `Blizzard`
- Wave-Preview, Missionen/Run-Ziele, Leaderboard, Bestscore
- Casual/Ranked mit getrennten Leaderboards in Nakama Storage

## Projektstruktur

- `web/` Frontend (HTML, CSS, Spiel-Logik in `game.js`, SVG-Assets)
- `nginx/default.conf` Nginx-Konfiguration inkl. Proxy nach Nakama (`/nakama/*`)
- `docker-compose.yml` Gesamter Stack (`web`, `nakama`, `postgres`)
- `.env.example` Lokale Konfiguration / Ports

## Voraussetzungen

- Docker + Docker Compose Plugin (`docker compose`)

## Start

```bash
cd /root/tower-defense-stack3
cp .env.example .env
docker compose up -d
```

## Zugriff / Ports

- Spiel (Nginx): `http://localhost:1400`
- Nakama HTTP API: `http://localhost:7350`
- Nakama Console: `http://localhost:7351`
- Nakama Healthcheck via Proxy: `http://localhost:1400/nakama/healthcheck`
- IP-Helferendpoint (fuer Profilbindung): `http://localhost:1400/meta/ip`

## Gameplay / Steuerung

- `Start Wave`: erste Welle starten (danach optional Auto-Wave)
- Turm links auswaehlen, dann auf die Karte klicken zum Platzieren
- Bestehenden Turm anklicken fuer Upgrade-/Verkauf-Panel
- Buttons: `Pause`, `Speed`, `Auto-Wave`, `Map`, `Sound`
- Spezialfaehigkeiten ueber Buttons oder Hotkeys ausloesen

## Hotkeys

- `1-9` Turmauswahl
- `U` Upgrade
- `V` Verkaufen
- `T` Zielmodus wechseln
- `M` Meteoriten-Schwarm
- `B` Blizzard
- `Space` Pause
- `G` Geschwindigkeit wechseln
- `K` Karte wechseln
- `O` Sound an/aus

## Konfiguration (`.env`)

Wichtige Variablen (siehe `.env.example`):

- `WEB_PORT` (Standard: `1400`)
- `NAKAMA_HTTP_PORT` (Standard: `7350`)
- `NAKAMA_CONSOLE_PORT` (Standard: `7351`)
- `POSTGRES_*` (DB-Zugang fuer Nakama)
- `NAKAMA_SERVER_KEY` (Server-Key fuer Nakama)

## Stoppen

```bash
docker compose down
```

## Reset (inkl. Datenbankdaten)

```bash
docker compose down -v
```
