import * as esbuild from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

// Unique per build: shown in the debug log and appended to the script URL so
// TV browsers never pair a fresh index.html with a cached sendspin.js.
const buildId = new Date().toISOString().replace(/\D/g, '').slice(0, 14);

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });

await esbuild.build({
  entryPoints: ['src/main.js'],
  bundle: true,
  outfile: 'dist/sendspin.js',
  format: 'iife',
  target: ['es2017'],
  platform: 'browser',
  sourcemap: true,
  minify: false,
  define: {
    'process.env.NODE_ENV': '"production"',
    __BUILD_ID__: JSON.stringify(buildId)
  }
});

await cp('public', 'dist', { recursive: true });

// Bundle the Inter font so the TV needs no internet access.
await mkdir('dist/fonts', { recursive: true });
for (const weight of [400, 600, 700]) {
  for (const ext of ['woff2', 'woff']) {
    const file = `inter-latin-${weight}-normal.${ext}`;
    await cp(`node_modules/@fontsource/inter/files/${file}`, `dist/fonts/${file}`);
  }
}

const html = await readFile('dist/index.html', 'utf8');
await writeFile('dist/index.html', html.replace('src="sendspin.js"', `src="sendspin.js?v=${buildId}"`));

// Mirror the build into the Music Assistant plugin, which serves it itself.
// Checked in, since Music Assistant has no npm; source maps stay out of it.
const providerWww = 'provider/vidaa_sendspin/www';
await rm(providerWww, { recursive: true, force: true });
await cp('dist', providerWww, { recursive: true, filter: (src) => !src.endsWith('.map') });

console.log(`Built dist/ and ${providerWww}/ (build ${buildId})`);
