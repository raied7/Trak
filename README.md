# Trak

Cross-platform mobile app for Chicago transit — CTA L, CTA Bus, and Metra
arrivals, alerts, and reminders. Device-only (no accounts, no backend).

## Stack

- **Expo SDK 55** (React Native + Expo Router) — iOS & Android from one TS codebase
- **AsyncStorage** for favorites
- **Direct API calls** to CTA Train Tracker, CTA Bus Tracker, and Metra GTFS-RT

## Phase 1 — what's in the box

- Tabbed shell: Favorites · Search · Alerts
- CTA Train Tracker client (`ttarrivals`, `ttfollow`, `ttpositions`)
- CTA Alerts client (route status + detailed alerts)
- Station search against a curated CTA L catalog
- Live arrivals board with 20-second refresh
- Favorite a stop with a star, long-press to remove
- Metra client stub (GTFS-RT) — fully fleshed out in phase 2

## Setup

```bash
npm install
cp .env.example .env
# fill in EXPO_PUBLIC_CTA_TRAIN_KEY from
# https://www.transitchicago.com/developers/traintrackerapply/
npm start
```

Then press `i` for iOS Simulator, `a` for Android Emulator, or scan the QR
code with the Expo Go app on a physical device.

## Roadmap

1. Arrivals board, favorites, alerts banner — done
2. CTA Bus parity + unified prediction model
3. Metra GTFS-RT decode (`protobufjs`) and arrivals surface
4. Local notifications: "leave by" and recurring commute reminders
5. Live train map with `ttpositions` + GTFS-RT vehicle positions
6. Full GTFS catalog import (replaces curated station list)
7. iOS/Android home-screen widgets
