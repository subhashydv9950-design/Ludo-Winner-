import { mkdir, copyFile } from "node:fs/promises";
const files = ["index.html", "styles.css", "game.js", "manifest.webmanifest", "sw.js", "favicon.svg"];
await mkdir("www", { recursive: true });
for (const file of files) await copyFile(file, "www/" + file);
console.log("Prepared Capacitor web assets in www/");
