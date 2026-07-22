import { cp, mkdir, writeFile } from 'node:fs/promises';

await mkdir('dist/.openai', { recursive: true });
await cp('.openai/hosting.json', 'dist/.openai/hosting.json');
await cp('dist/server/ssr/index.mjs', 'dist/server/ssr/index.js');
await writeFile(
  'dist/server/index.js',
  "import handler from './index.mjs';\nexport default { fetch: handler };\n"
);
await writeFile('dist/package.json', '{"type":"module"}\n');
