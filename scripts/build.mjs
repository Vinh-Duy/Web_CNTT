import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist/src', { recursive: true });
await cp('assets', 'dist/assets', { recursive: true });
await cp('index.html', 'dist/index.html');
await cp('src/main.js', 'dist/src/main.js');
await cp('src/album.js', 'dist/src/album.js');
await cp('src/voices.js', 'dist/src/voices.js');
await cp('src/landing.css', 'dist/src/landing.css');
await cp('src/style.css', 'dist/src/style.css');
await cp('src/refine.css', 'dist/src/refine.css');
await cp('src/portal.css', 'dist/src/portal.css');
await cp('src/visual.css', 'dist/src/visual.css');
await cp('src/portal.js', 'dist/src/portal.js');
await cp('src/reviews.js', 'dist/src/reviews.js');
console.log('Built static site in dist/');
