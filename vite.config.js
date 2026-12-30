import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Alles in einer Datei: So lässt sich der Prototyp überall öffnen und als Link teilen.
export default defineConfig({ plugins: [viteSingleFile()], build: { chunkSizeWarningLimit: 1500 } });
