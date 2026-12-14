import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';

const output = process.argv.slice(2).find(arg => arg.startsWith('--outfile='));
await build({
  entryPoints: ['app/web/app.js'],
  outfile: output?.slice('--outfile='.length) ?? 'bin/assets/app.js',
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'edge120',
  legalComments: 'linked',
  plugins: [{
    name: 'simplified-chinese-date-format',
    setup(build) {
      // Localize the pinned reader before it merges equivalent styles.
      // Its existing lookup still gives explicit workbook formats priority.
      build.onLoad({ filter: /[\\/]ooxml-core[\\/]dist[\\/]xlsx[\\/]load[\\/]index\.mjs$/ }, async ({ path }) => {
        const source = await readFile(path, 'utf8');
        const signature = 'function builtinFormat(id) {';
        if (source.split(signature).length !== 2) {
          throw new Error('Review the Chinese date format mapping for this XLSX reader version.');
        }
        return { contents: source.replace(signature, signature + '\n  if (id === 58) return \'m"月"d"日"\';') };
      });
    },
  }],
});
