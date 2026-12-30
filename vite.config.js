import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Dasselbe Spiel in zwei Darstellungen: 3D (`vite build`) und 2.5D als Papiertheater (`vite build --mode 25d`).
// Alles kommt in eine Datei: So lässt sich der Prototyp überall öffnen und als Link teilen.
export default defineConfig(({ mode }) => {
  const papier = mode === '25d';
  const aus = (datei) => fileURLToPath(new URL(`src/${papier ? 'spiel25' : 'spiel'}/${datei}`, import.meta.url));
  const titel = {
    name: 'titel',
    transformIndexHtml: (html) =>
      papier ? html.replace('Mathe-Welt Prototyp', 'Mathe-Welt 2.5D').replace('3D-Prototyp', '2.5D-Prototyp') : html,
  };
  return {
    resolve: { alias: { '#formen': aus('formen.js'), '#kulisse': aus('kulisse.js') } },
    plugins: [titel, viteSingleFile()],
    build: { outDir: papier ? 'dist-25d' : 'dist', chunkSizeWarningLimit: 1500 },
  };
});
