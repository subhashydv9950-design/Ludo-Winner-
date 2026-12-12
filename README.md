# Ludo Winner

A mobile-first Ludo game for web and Android, with a Three.js WebGL-rendered board.

## Play
https://subhashydv9950-design.github.io/Ludo-Winner-/

## Implemented
- Three.js 3D board, raised coloured bases, lighting and shadows
- 3D tokens with selectable legal moves
- Drag-to-rotate camera, rotate/reset controls and zoom
- Ultra and Balanced graphics presets
- 2, 3 or 4 local players on one device (pass-and-play)
- Computer opponents, dice, token entry and movement
- Captures, safe squares, exact finish, win detection and six rules
- Home, Classic Game, Rules and Player Profile pages
- Responsive web layout, PWA shell and Capacitor Android configuration

## Not yet implemented
Internet multiplayer, matchmaking, private online rooms, account login, cloud save, friends, chat/voice, tournaments, spectator mode, global leaderboards and server-side anti-cheat. These need a real backend and configuration; the current build does not claim remote multiplayer.

## Android
Install from Chrome or use the included Capacitor configuration and GitHub Actions APK workflow.

## Local development
Serve this folder over localhost or HTTPS in a modern browser. Three.js loads from jsDelivr, so the first 3D load requires internet.
