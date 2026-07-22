import { cp, mkdir, writeFile } from 'node:fs/promises';

await mkdir('dist/.openai', { recursive: true });
await cp('.openai/hosting.json', 'dist/.openai/hosting.json');
await cp('dist/server/index.mjs', 'dist/server/index.js');
await writeFile('dist/package.json', '{"type":"module"}\n');
