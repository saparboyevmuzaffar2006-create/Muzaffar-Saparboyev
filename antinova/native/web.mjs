// Veb-ilovani native loyihalar uchun www/ papkasiga ko'chiradi.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
for (const p of ['index.html', 'login.js', 'manifest.webmanifest', 'icons', 'shared', 'vendor', 'admin', 'student']) cpSync('../' + p, 'www/' + p, { recursive: true });
