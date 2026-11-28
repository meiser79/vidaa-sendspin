import * as esbuild from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

// Unique per build: shown in the debug log and appended to the script URL so
// TV browsers never pair a fresh index.html with a cached sendspin.js.
const buildId = new Date().toISOString().replace(/\D/g, '').slice(0, 14);

// Built straight into the Music Assistant plugin, which serves it itself. Checked
// in, since Music Assistant installs the plugin without running npm.
const out = 'provider/vidaa_sendspin/www';

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

await esbuild.build({
  entryPoints: ['src/main.js'],
  bundle: true,
  outfile: `${out}/sendspin.js`,
  format: 'iife',
  target: ['es2017'],
  platform: 'browser',
  sourcemap: false,
  minify: false,
  define: {
    'process.env.NODE_ENV': '"production"',
    __BUILD_ID__: JSON.stringify(buildId)
  }
});

await cp('public', out, { recursive: true });

// Bundle the Inter font so the TV needs no internet access.
await mkdir(`${out}/fonts`, { recursive: true });
for (const weight of [400, 600, 700]) {
  for (const ext of ['woff2', 'woff']) {
    const file = `inter-latin-${weight}-normal.${ext}`;
    await cp(`node_modules/@fontsource/inter/files/${file}`, `${out}/fonts/${file}`);
  }
}

const html = await readFile(`${out}/index.html`, 'utf8');
await writeFile(`${out}/index.html`, html.replace('src="sendspin.js"', `src="sendspin.js?v=${buildId}"`));

console.log(`Built ${out}/ (build ${buildId})`);
