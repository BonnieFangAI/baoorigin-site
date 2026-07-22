import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });

const files = [
  'index.html',
  'privacy.html',
  '404.html',
  'styles.css',
  'script.js',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  '_headers',
];

for (const file of files) {
  await cp(file, `dist/${file}`);
}

await cp('assets', 'dist/assets', { recursive: true });
