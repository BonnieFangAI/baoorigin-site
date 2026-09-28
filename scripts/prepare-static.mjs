import { cp, mkdir, rm } from 'node:fs/promises';

await rm('public', { recursive: true, force: true });
await mkdir('public/assets', { recursive: true });

const files = [
  ['index.html', 'public/index-static.html'],
  ['privacy.html', 'public/privacy.html'],
  ['404.html', 'public/404.html'],
  ['styles.css', 'public/styles.css'],
  ['script.js', 'public/script.js'],
  ['robots.txt', 'public/robots.txt'],
  ['sitemap.xml', 'public/sitemap.xml'],
  ['site.webmanifest', 'public/site.webmanifest'],
];

for (const [source, destination] of files) {
  await cp(source, destination);
}

await cp('assets', 'public/assets', { recursive: true });
await cp('sv', 'public/sv', { recursive: true });
await cp('china-sourcing', 'public/china-sourcing', { recursive: true });
await cp('find-a-manufacturer-in-china', 'public/find-a-manufacturer-in-china', { recursive: true });
await cp('supplier-verification-china', 'public/supplier-verification-china', { recursive: true });
await cp('insights', 'public/insights', { recursive: true });
await cp('email-signature', 'public/email-signature', { recursive: true });
