# Ludo Winner

A mobile-first, installable Ludo game for web and Android devices.

## Play
https://subhashydv9950-design.github.io/Ludo-Winner-/

## Current features
- 2, 3 or 4 local players on one device (pass-and-play)
- Optional computer opponents
- Dice rolling, token entry and step-by-step token movement
- Captures, safe squares, exact finish and win detection
- Six bonus turns and three consecutive sixes rule
- Separate Home, Classic Game, Rules and Player Profile pages\n- Large classic 4-colour board with traditional home bases and clear tracks\n- Responsive board with polished, dimensional styling
- Sound effects, quick rules and installable offline PWA shell
- Service-worker caching for repeat/offline visits

## Android
The web app can be installed from Chrome using **Install app** or **Add to Home screen**. A Capacitor configuration and GitHub Actions workflow are included to build a debug Android APK.

## Run locally
Open `index.html` in a modern browser. For PWA/service-worker testing, serve the folder over localhost or HTTPS.

## Multiplayer scope
This build is local pass-and-play on the same device, plus computer opponents. It does not claim internet matchmaking or remote rooms.
