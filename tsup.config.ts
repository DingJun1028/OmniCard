import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'src/soul-entity.ts',
    'src/crdt-engine.ts',
    'src/sqlite-storage.ts',
    'src/temporal/soul-sync-workflow.ts',
    'src/temporal/activities.ts',
    'src/temporal/worker.ts',
  ],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  outDir: 'dist',
  treeshake: true,
  minify: false,
  platform: 'node',
  target: 'es2022',
});
